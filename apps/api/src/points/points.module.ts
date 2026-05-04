import { Module } from '@nestjs/common';
import { PointsController } from './points.controller';
import { DashboardController } from './dashboard.controller';
import { PointsService } from './points.service';

@Module({
  controllers: [PointsController, DashboardController],
  providers: [PointsService],
  exports: [PointsService],
})
export class PointsModule {}
