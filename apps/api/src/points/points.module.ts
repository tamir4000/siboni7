import { Module } from '@nestjs/common';
import { NotificationsModule } from '../notifications/notifications.module';
import { PointsController } from './points.controller';
import { DashboardController } from './dashboard.controller';
import { PointsService } from './points.service';

@Module({
  imports: [NotificationsModule],
  controllers: [PointsController, DashboardController],
  providers: [PointsService],
  exports: [PointsService],
})
export class PointsModule {}
