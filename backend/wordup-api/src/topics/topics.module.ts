import { Module } from '@nestjs/common';

import { AuthModule } from '../auth/auth.module';
import { AdminTopicsController } from './admin-topics.controller';
import { TopicsController } from './topics.controller';
import { TopicsService } from './topics.service';

@Module({
  imports: [AuthModule],
  controllers: [TopicsController, AdminTopicsController],
  providers: [TopicsService],
  exports: [TopicsService],
})
export class TopicsModule {}
