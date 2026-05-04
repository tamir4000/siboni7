import { Controller, Get, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser, type AuthedUser } from '../common/current-user.decorator';
import { MemberService } from './member.service';

@UseGuards(JwtAuthGuard)
@Controller('user/me')
export class UserController {
  constructor(private readonly members: MemberService) {}

  @Get('clubs')
  clubs(@CurrentUser() user: AuthedUser) {
    return this.members.listClubsForUser(user.sub);
  }
}
