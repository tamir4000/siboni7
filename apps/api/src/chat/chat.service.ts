import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, type ChatMessage, type ChatThread } from '@prisma/client';
import type {
  ChatMessageView,
  ChatThreadView,
  SendChatMessageDto,
} from '@siboni7/contracts';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';

type ThreadWithBusiness = ChatThread & {
  business: { id: string; name: string; ownerId: string };
  customer: { id: string; displayName: string };
};

@Injectable()
export class ChatService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notifications: NotificationsService,
  ) {}

  async openThread(customerId: string, businessId: string): Promise<ChatThreadView> {
    const business = await this.prisma.business.findUnique({ where: { id: businessId } });
    if (!business) throw new NotFoundException('business not found');

    const membership = await this.prisma.membership.findUnique({
      where: { userId_businessId: { userId: customerId, businessId } },
    });
    if (!membership) throw new ForbiddenException('join the business before opening chat');

    const thread = await this.prisma.chatThread.upsert({
      where: { customerId_businessId: { customerId, businessId } },
      create: { customerId, businessId },
      update: {},
      include: {
        business: { select: { id: true, name: true, ownerId: true } },
        customer: { select: { id: true, displayName: true } },
      },
    });
    return this.serializeThread(thread, /*viewerIsOwner*/ false);
  }

  async listThreadsForUser(userId: string, role: 'CUSTOMER' | 'OWNER'): Promise<ChatThreadView[]> {
    const where: Prisma.ChatThreadWhereInput =
      role === 'OWNER' ? { business: { ownerId: userId } } : { customerId: userId };

    const threads = await this.prisma.chatThread.findMany({
      where,
      include: {
        business: { select: { id: true, name: true, ownerId: true } },
        customer: { select: { id: true, displayName: true } },
        messages: { orderBy: { createdAt: 'desc' }, take: 1 },
      },
      orderBy: [{ lastMessageAt: 'desc' }, { createdAt: 'desc' }],
    });

    const isOwner = role === 'OWNER';
    return Promise.all(
      threads.map(async (t) => {
        const last = t.messages[0];
        const unreadCount = await this.prisma.chatMessage.count({
          where: {
            threadId: t.id,
            ...(isOwner ? { readByOwner: false } : { readByCustomer: false }),
            NOT: { senderId: userId },
          },
        });
        return {
          ...this.serializeThread(t, isOwner),
          lastMessageAt: t.lastMessageAt?.toISOString() ?? null,
          lastMessagePreview: last ? this.preview(last) : null,
          unreadCount,
        };
      }),
    );
  }

  async getMessages(threadId: string, viewer: { id: string; role: 'CUSTOMER' | 'OWNER' }): Promise<ChatMessageView[]> {
    await this.assertThreadAccess(threadId, viewer);
    const rows = await this.prisma.chatMessage.findMany({
      where: { threadId },
      include: { sender: { select: { id: true, role: true } } },
      orderBy: { createdAt: 'asc' },
      take: 200,
    });
    return rows.map((m) => ({
      id: m.id,
      threadId: m.threadId,
      senderId: m.senderId,
      senderRole: m.sender.role as 'CUSTOMER' | 'OWNER',
      body: m.body,
      kind: m.kind,
      payload: (m.payload as Record<string, unknown> | null) ?? null,
      createdAt: m.createdAt.toISOString(),
    }));
  }

  async send(
    threadId: string,
    sender: { id: string; role: 'CUSTOMER' | 'OWNER' },
    dto: SendChatMessageDto,
  ): Promise<ChatMessageView> {
    const thread = await this.assertThreadAccess(threadId, sender);
    if (dto.kind === 'BENEFIT' && sender.role !== 'OWNER') {
      throw new ForbiddenException('only owners can send benefit cards');
    }

    const now = new Date();
    const created = await this.prisma.chatMessage.create({
      data: {
        threadId,
        senderId: sender.id,
        body: dto.body,
        kind: dto.kind,
        payload: dto.payload === undefined ? Prisma.JsonNull : (dto.payload as Prisma.InputJsonValue),
        readByCustomer: sender.role === 'CUSTOMER',
        readByOwner: sender.role === 'OWNER',
      },
      include: { sender: { select: { id: true, role: true } } },
    });
    await this.prisma.chatThread.update({
      where: { id: threadId },
      data: { lastMessageAt: now },
    });

    const recipientId = sender.role === 'CUSTOMER' ? thread.business.ownerId : thread.customerId;
    await this.notifications.create({
      userId: recipientId,
      kind: 'CHAT_MESSAGE',
      title: thread.business.name,
      body: this.preview(created),
      payload: { threadId },
    });

    return {
      id: created.id,
      threadId: created.threadId,
      senderId: created.senderId,
      senderRole: created.sender.role as 'CUSTOMER' | 'OWNER',
      body: created.body,
      kind: created.kind,
      payload: (created.payload as Record<string, unknown> | null) ?? null,
      createdAt: created.createdAt.toISOString(),
    };
  }

  async markRead(threadId: string, viewer: { id: string; role: 'CUSTOMER' | 'OWNER' }): Promise<void> {
    await this.assertThreadAccess(threadId, viewer);
    await this.prisma.chatMessage.updateMany({
      where: {
        threadId,
        NOT: { senderId: viewer.id },
        ...(viewer.role === 'OWNER' ? { readByOwner: false } : { readByCustomer: false }),
      },
      data: viewer.role === 'OWNER' ? { readByOwner: true } : { readByCustomer: true },
    });
  }

  private async assertThreadAccess(
    threadId: string,
    viewer: { id: string; role: 'CUSTOMER' | 'OWNER' },
  ): Promise<ThreadWithBusiness> {
    const thread = await this.prisma.chatThread.findUnique({
      where: { id: threadId },
      include: {
        business: { select: { id: true, name: true, ownerId: true } },
        customer: { select: { id: true, displayName: true } },
      },
    });
    if (!thread) throw new NotFoundException('thread not found');
    const isOwner = thread.business.ownerId === viewer.id;
    const isCustomer = thread.customerId === viewer.id;
    if (!isOwner && !isCustomer) throw new ForbiddenException('not a participant');
    return thread;
  }

  private serializeThread(t: ThreadWithBusiness, _isOwner: boolean): ChatThreadView {
    return {
      id: t.id,
      businessId: t.business.id,
      businessName: t.business.name,
      customerId: t.customer.id,
      customerName: t.customer.displayName,
      lastMessageAt: t.lastMessageAt?.toISOString() ?? null,
      lastMessagePreview: null,
      unreadCount: 0,
    };
  }

  private preview(m: ChatMessage): string {
    if (m.kind === 'BENEFIT') {
      const points = (m.payload as { points?: number } | null)?.points;
      return points ? `🎁 +${points} נק'` : '🎁 הטבה';
    }
    return m.body.length > 60 ? `${m.body.slice(0, 60)}…` : m.body;
  }
}
