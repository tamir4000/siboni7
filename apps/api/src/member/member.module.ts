import { Module } from '@nestjs/common';
import { MemberController } from './member.controller';
import { UserController } from './user.controller';
import { MemberService } from './member.service';

@Module({
  controllers: [MemberController, UserController],
  providers: [MemberService],
  exports: [MemberService],
})
export class MemberModule {}
