import { Controller, Get, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser, type AuthedUser } from '../common/current-user.decorator';
import { PointsService } from './points.service';

@UseGuards(JwtAuthGuard)
@Controller('user/me/dashboard')
export class DashboardController {
  constructor(private readonly points: PointsService) {}

  @Get()
  dashboard(@CurrentUser() user: AuthedUser) {
    return this.points.dashboardFor(user.sub);
  }
}
