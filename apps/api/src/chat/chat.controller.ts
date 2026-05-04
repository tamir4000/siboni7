import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { OpenChatThreadDto, SendChatMessageDto } from '@siboni7/contracts';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser, type AuthedUser } from '../common/current-user.decorator';
import { ZodValidationPipe } from '../common/zod.pipe';
import { ChatService } from './chat.service';

@UseGuards(JwtAuthGuard)
@Controller('chat')
export class ChatController {
  constructor(private readonly chat: ChatService) {}

  @Get('threads')
  listThreads(@CurrentUser() user: AuthedUser) {
    return this.chat.listThreadsForUser(user.sub, user.role);
  }

  @Post('threads')
  openThread(
    @CurrentUser() user: AuthedUser,
    @Body(new ZodValidationPipe(OpenChatThreadDto)) dto: OpenChatThreadDto,
  ) {
    return this.chat.openThread(user.sub, dto.businessId);
  }

  @Get('threads/:id/messages')
  getMessages(@CurrentUser() user: AuthedUser, @Param('id') id: string) {
    return this.chat.getMessages(id, { id: user.sub, role: user.role });
  }

  @Post('threads/:id/messages')
  send(
    @CurrentUser() user: AuthedUser,
    @Param('id') id: string,
    @Body(new ZodValidationPipe(SendChatMessageDto)) dto: SendChatMessageDto,
  ) {
    return this.chat.send(id, { id: user.sub, role: user.role }, dto);
  }

  @Post('threads/:id/read')
  @HttpCode(HttpStatus.NO_CONTENT)
  markRead(@CurrentUser() user: AuthedUser, @Param('id') id: string) {
    return this.chat.markRead(id, { id: user.sub, role: user.role });
  }
}
