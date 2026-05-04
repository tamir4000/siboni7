import { Controller, Get, HttpCode, HttpStatus, Param, Post, UseGuards } from '@nestjs/common';
import type { NotificationView, UnreadCount } from '@siboni7/contracts';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser, type AuthedUser } from '../common/current-user.decorator';
import { NotificationsService } from './notifications.service';

@UseGuards(JwtAuthGuard)
@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notifications: NotificationsService) {}

  @Get()
  list(@CurrentUser() user: AuthedUser): Promise<NotificationView[]> {
    return this.notifications.listFor(user.sub);
  }

  @Get('unread-count')
  async unreadCount(@CurrentUser() user: AuthedUser): Promise<UnreadCount> {
    const unread = await this.notifications.unreadCount(user.sub);
    return { unread };
  }

  @Post(':id/read')
  @HttpCode(HttpStatus.NO_CONTENT)
  async markRead(@CurrentUser() user: AuthedUser, @Param('id') id: string): Promise<void> {
    await this.notifications.markRead(user.sub, id);
  }

  @Post('read-all')
  @HttpCode(HttpStatus.NO_CONTENT)
  async markAllRead(@CurrentUser() user: AuthedUser): Promise<void> {
    await this.notifications.markAllRead(user.sub);
  }
}
