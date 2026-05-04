import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { FileCustomerReportDto } from '@siboni7/contracts';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser, type AuthedUser } from '../common/current-user.decorator';
import { ZodValidationPipe } from '../common/zod.pipe';
import { ReportsService } from './reports.service';

@UseGuards(JwtAuthGuard)
@Controller('business/:id')
export class ReportsController {
  constructor(private readonly reports: ReportsService) {}

  @Post('member/:uid/reports')
  file(
    @CurrentUser() user: AuthedUser,
    @Param('id') businessId: string,
    @Param('uid') memberUserId: string,
    @Body(new ZodValidationPipe(FileCustomerReportDto)) dto: FileCustomerReportDto,
  ) {
    return this.reports.file(user.sub, businessId, memberUserId, dto);
  }

  @Get('reports')
  list(@CurrentUser() user: AuthedUser, @Param('id') businessId: string) {
    return this.reports.listForBusiness(user.sub, businessId);
  }
}
