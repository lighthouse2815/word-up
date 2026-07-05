import { Module } from '@nestjs/common';

import { AuthModule } from '../auth/auth.module';
import { TopicsModule } from '../topics/topics.module';
import { AdminQuizzesController } from './admin-quizzes.controller';
import { QuizzesController } from './quizzes.controller';
import { QuizzesService } from './quizzes.service';

@Module({
  imports: [AuthModule, TopicsModule],
  controllers: [QuizzesController, AdminQuizzesController],
  providers: [QuizzesService],
  exports: [QuizzesService],
})
export class QuizzesModule {}
