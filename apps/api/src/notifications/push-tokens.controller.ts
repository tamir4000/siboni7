import { Body, Controller, Delete, HttpCode, HttpStatus, Param, Post, UseGuards } from '@nestjs/common';
import { RegisterPushTokenDto } from '@siboni7/contracts';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser, type AuthedUser } from '../common/current-user.decorator';
import { ZodValidationPipe } from '../common/zod.pipe';
import { PushTokensService } from './push-tokens.service';

@UseGuards(JwtAuthGuard)
@Controller('push-tokens')
export class PushTokensController {
  constructor(private readonly pushTokens: PushTokensService) {}

  @Post()
  @HttpCode(HttpStatus.NO_CONTENT)
  async register(
    @CurrentUser() user: AuthedUser,
    @Body(new ZodValidationPipe(RegisterPushTokenDto)) dto: RegisterPushTokenDto,
  ): Promise<void> {
    await this.pushTokens.register(user.sub, dto.token, dto.platform);
  }

  @Delete(':token')
  @HttpCode(HttpStatus.NO_CONTENT)
  async unregister(
    @CurrentUser() user: AuthedUser,
    @Param('token') token: string,
  ): Promise<void> {
    await this.pushTokens.unregister(user.sub, token);
  }
}
