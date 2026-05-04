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

@Injectable()
export class PointsService {
  constructor(private readonly prisma: PrismaService) {}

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

    const newTotal = Math.max(0, membership.totalPoints + delta);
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

    return {
      totalPoints: updated.totalPoints,
      tier: tierFor(updated.totalPoints).id,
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

  // Re-exported so other layers don't import contracts directly.
  static tiers = TIERS;
}
