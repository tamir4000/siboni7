import { Body, Controller, Param, Post, UseGuards } from '@nestjs/common';
import { AwardPointsDto } from '@siboni7/contracts';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser, type AuthedUser } from '../common/current-user.decorator';
import { ZodValidationPipe } from '../common/zod.pipe';
import { PointsService } from './points.service';

@UseGuards(JwtAuthGuard)
@Controller('business/:id/member/:uid/points')
export class PointsController {
  constructor(private readonly points: PointsService) {}

  @Post()
  award(
    @CurrentUser() user: AuthedUser,
    @Param('id') businessId: string,
    @Param('uid') memberUserId: string,
    @Body(new ZodValidationPipe(AwardPointsDto)) dto: AwardPointsDto,
  ) {
    return this.points.award(businessId, memberUserId, user.sub, dto.delta, dto.reason);
  }
}
