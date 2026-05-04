import {
  Body,
  Controller,
  ForbiddenException,
  Get,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { JoinBusinessDto } from '@siboni7/contracts';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser, type AuthedUser } from '../common/current-user.decorator';
import { ZodValidationPipe } from '../common/zod.pipe';
import { MemberService } from './member.service';

@UseGuards(JwtAuthGuard)
@Controller()
export class MemberController {
  constructor(private readonly members: MemberService) {}

  // Customer joins a business by scanning its QR. The QR payload alone is
  // enough to identify the target business, so no businessId in the path.
  @Post('business/join')
  join(
    @CurrentUser() user: AuthedUser,
    @Body(new ZodValidationPipe(JoinBusinessDto)) dto: JoinBusinessDto,
  ) {
    return this.members.joinByQr(user.sub, dto.qrPayload);
  }

  @Get('business/:id/members')
  list(@CurrentUser() user: AuthedUser, @Param('id') businessId: string) {
    if (user.role !== 'OWNER') throw new ForbiddenException('owners only');
    return this.members.listMembers(businessId, user.sub);
  }
}
