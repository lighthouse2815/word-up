import { Module } from '@nestjs/common';

import { AuthModule } from '../auth/auth.module';
import { TopicsModule } from '../topics/topics.module';
import { AdminGamesController } from './admin-games.controller';
import { GamesController } from './games.controller';
import { GamesService } from './games.service';

@Module({
  imports: [AuthModule, TopicsModule],
  controllers: [GamesController, AdminGamesController],
  providers: [GamesService],
  exports: [GamesService],
})
export class GamesModule {}
