import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  TIERS,
  nextTier,
  tierFor,
  type DashboardSummary,
  type PointEvent as PointEventDto,
} from '@siboni7/contracts';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class PointsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notifications: NotificationsService,
  ) {}

  async award(
    businessId: string,
    targetUserId: string,
    actorOwnerId: string,
    delta: number,
    reason: string | undefined,
  ) {
    if (delta === 0) throw new BadRequestException('delta must be non-zero');

    const business = await this.prisma.business.findUnique({ where: { id: businessId } });
    if (!business) throw new NotFoundException('business not found');
    if (business.ownerId !== actorOwnerId) throw new ForbiddenException('not the owner');

    const membership = await this.prisma.membership.findUnique({
      where: { userId_businessId: { userId: targetUserId, businessId } },
    });
    if (!membership) throw new NotFoundException('user is not a member of this business');

    const previousTotal = membership.totalPoints;
    const newTotal = Math.max(0, previousTotal + delta);
    const previousTier = tierFor(previousTotal).id;
    const newTier = tierFor(newTotal).id;

    const [, updated] = await this.prisma.$transaction([
      this.prisma.pointEvent.create({
        data: {
          userId: targetUserId,
          businessId,
          delta,
          reason,
          createdBy: actorOwnerId,
        },
      }),
      this.prisma.membership.update({
        where: { id: membership.id },
        data: { totalPoints: newTotal },
      }),
    ]);

    await this.notifications.create({
      userId: targetUserId,
      kind: 'POINTS_AWARDED',
      title: business.name,
      body:
        delta > 0
          ? `+${delta} נקודות${reason ? ` · ${reason}` : ''}`
          : `${delta} נקודות${reason ? ` · ${reason}` : ''}`,
      payload: { businessId, delta, reason: reason ?? null },
    });
    if (newTier !== previousTier && newTotal > previousTotal) {
      await this.notifications.create({
        userId: targetUserId,
        kind: 'TIER_UP',
        title: 'עליה בדרגה',
        body: `הדרגה החדשה שלך: ${newTier}`,
        payload: { businessId, tier: newTier },
      });
    }

    return {
      totalPoints: updated.totalPoints,
      tier: newTier,
    };
  }

  async dashboardFor(userId: string): Promise<DashboardSummary> {
    const memberships = await this.prisma.membership.findMany({
      where: { userId },
      include: { business: true },
    });
    const totalPoints = memberships.reduce((acc, m) => acc + m.totalPoints, 0);
    const current = tierFor(totalPoints);
    const next = nextTier(totalPoints);

    const events = await this.prisma.pointEvent.findMany({
      where: { userId },
      include: { business: true },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });

    const recentEvents: PointEventDto[] = events.map((e) => ({
      id: e.id,
      delta: e.delta,
      reason: e.reason,
      createdAt: e.createdAt.toISOString(),
      businessId: e.businessId,
      businessName: e.business.name,
    }));

    return {
      totalPoints,
      tier: current.id,
      nextTier: next?.id ?? null,
      pointsToNextTier: next ? Math.max(0, next.min - totalPoints) : null,
      clubCount: memberships.length,
      recentEvents,
    };
  }

  static tiers = TIERS;
}
