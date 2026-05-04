import {
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import type {
  CustomerReportView,
  FileCustomerReportDto,
  ReportSeverity,
} from '@siboni7/contracts';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class ReportsService {
  private readonly logger = new Logger(ReportsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly notifications: NotificationsService,
  ) {}

  async file(
    actorId: string,
    businessId: string,
    customerId: string,
    dto: FileCustomerReportDto,
  ): Promise<CustomerReportView> {
    const business = await this.prisma.business.findUnique({ where: { id: businessId } });
    if (!business) throw new NotFoundException('business not found');
    if (business.ownerId !== actorId) throw new ForbiddenException('not the owner');

    const membership = await this.prisma.membership.findUnique({
      where: { userId_businessId: { userId: customerId, businessId } },
    });
    if (!membership) throw new NotFoundException('user is not a member');

    const customer = await this.prisma.user.findUniqueOrThrow({
      where: { id: customerId },
      select: { id: true, displayName: true },
    });

    const created = await this.prisma.customerReport.create({
      data: {
        businessId,
        customerId,
        reportedBy: actorId,
        severity: dto.severity,
        reason: dto.reason,
        notes: dto.notes,
      },
    });

    if (dto.severity === 'HIGH') {
      // Production hook would email a manager / on-call here. Logging keeps the
      // wire visible in dev without adding a mail dependency in this slice.
      this.logger.warn(
        `[manager-alert] HIGH-severity report ${created.id} on customer ${customerId} by owner ${actorId}: ${dto.reason}`,
      );
    }

    await this.notifications.create({
      userId: customerId,
      kind: 'REPORT_FILED',
      title: business.name,
      body: this.severityLabel(dto.severity),
      payload: { reportId: created.id, severity: dto.severity },
    });

    return {
      id: created.id,
      businessId,
      businessName: business.name,
      customerId,
      customerName: customer.displayName,
      reportedBy: actorId,
      severity: created.severity,
      reason: created.reason,
      notes: created.notes,
      createdAt: created.createdAt.toISOString(),
    };
  }

  async listForBusiness(actorId: string, businessId: string): Promise<CustomerReportView[]> {
    const business = await this.prisma.business.findUnique({ where: { id: businessId } });
    if (!business) throw new NotFoundException('business not found');
    if (business.ownerId !== actorId) throw new ForbiddenException('not the owner');

    const rows = await this.prisma.customerReport.findMany({
      where: { businessId },
      include: { customer: { select: { displayName: true } } },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
    return rows.map((r) => ({
      id: r.id,
      businessId: r.businessId,
      businessName: business.name,
      customerId: r.customerId,
      customerName: r.customer.displayName,
      reportedBy: r.reportedBy,
      severity: r.severity,
      reason: r.reason,
      notes: r.notes,
      createdAt: r.createdAt.toISOString(),
    }));
  }

  private severityLabel(severity: ReportSeverity): string {
    switch (severity) {
      case 'LOW':
        return 'דווחת באירוע ברמת חומרה נמוכה';
      case 'MEDIUM':
        return 'דווחת באירוע ברמת חומרה בינונית';
      case 'HIGH':
        return 'דווחת באירוע ברמת חומרה גבוהה';
    }
  }
}
