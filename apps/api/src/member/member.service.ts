import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { tierFor, type ClubSummary, type MembershipSummary } from '@siboni7/contracts';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class MemberService {
  constructor(private readonly prisma: PrismaService) {}

  async joinByQr(userId: string, qrPayload: string): Promise<ClubSummary> {
    const business = await this.prisma.business.findUnique({ where: { joinPayload: qrPayload } });
    if (!business) throw new NotFoundException('invalid join code');

    const existing = await this.prisma.membership.findUnique({
      where: { userId_businessId: { userId, businessId: business.id } },
    });
    if (existing) throw new ConflictException('already a member of this business');

    const membership = await this.prisma.membership.create({
      data: { userId, businessId: business.id },
      include: { business: true },
    });
    return {
      membershipId: membership.id,
      businessId: business.id,
      businessName: business.name,
      totalPoints: membership.totalPoints,
      tier: tierFor(membership.totalPoints).id,
      joinedAt: membership.joinedAt.toISOString(),
    };
  }

  async listMembers(businessId: string, requesterId: string): Promise<MembershipSummary[]> {
    const business = await this.prisma.business.findUnique({ where: { id: businessId } });
    if (!business) throw new NotFoundException('business not found');
    if (business.ownerId !== requesterId) throw new ForbiddenException('not the owner');

    const memberships = await this.prisma.membership.findMany({
      where: { businessId },
      include: { user: true },
      orderBy: { joinedAt: 'desc' },
    });

    return memberships.map((m) => ({
      membershipId: m.id,
      userId: m.userId,
      displayName: m.user.displayName,
      joinedAt: m.joinedAt.toISOString(),
      totalPoints: m.totalPoints,
      tier: tierFor(m.totalPoints).id,
    }));
  }

  async listClubsForUser(userId: string): Promise<ClubSummary[]> {
    const memberships = await this.prisma.membership.findMany({
      where: { userId },
      include: { business: true },
      orderBy: { joinedAt: 'desc' },
    });
    return memberships.map((m) => ({
      membershipId: m.id,
      businessId: m.businessId,
      businessName: m.business.name,
      totalPoints: m.totalPoints,
      tier: tierFor(m.totalPoints).id,
      joinedAt: m.joinedAt.toISOString(),
    }));
  }
}
