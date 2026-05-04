import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import type { BusinessJoinPayload, BusinessSummary } from '@siboni7/contracts';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class BusinessService {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string): Promise<BusinessSummary> {
    const business = await this.prisma.business.findUnique({
      where: { id },
      include: { _count: { select: { members: true } } },
    });
    if (!business) throw new NotFoundException('business not found');
    return {
      id: business.id,
      name: business.name,
      ownerId: business.ownerId,
      memberCount: business._count.members,
      createdAt: business.createdAt.toISOString(),
    };
  }

  async findOwnedBy(ownerId: string): Promise<BusinessSummary | null> {
    const business = await this.prisma.business.findFirst({
      where: { ownerId },
      include: { _count: { select: { members: true } } },
    });
    if (!business) return null;
    return {
      id: business.id,
      name: business.name,
      ownerId: business.ownerId,
      memberCount: business._count.members,
      createdAt: business.createdAt.toISOString(),
    };
  }

  async getJoinPayload(businessId: string, ownerId: string): Promise<BusinessJoinPayload> {
    const business = await this.prisma.business.findUnique({ where: { id: businessId } });
    if (!business) throw new NotFoundException('business not found');
    if (business.ownerId !== ownerId) throw new ForbiddenException('not the owner');
    return { businessId: business.id, qrPayload: business.joinPayload };
  }

  async create(ownerId: string, name: string): Promise<BusinessSummary> {
    const business = await this.prisma.business.create({
      data: {
        name,
        ownerId,
        joinPayload: `siboni7:${uuidv4()}`,
      },
    });
    return {
      id: business.id,
      name: business.name,
      ownerId: business.ownerId,
      memberCount: 0,
      createdAt: business.createdAt.toISOString(),
    };
  }
}
