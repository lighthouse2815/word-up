import { Module } from '@nestjs/common';

import { AuthModule } from '../auth/auth.module';
import { TopicsModule } from '../topics/topics.module';
import { AdminVocabulariesController } from './admin-vocabularies.controller';
import { VocabulariesController } from './vocabularies.controller';
import { VocabulariesService } from './vocabularies.service';

@Module({
  imports: [AuthModule, TopicsModule],
  controllers: [VocabulariesController, AdminVocabulariesController],
  providers: [VocabulariesService],
  exports: [VocabulariesService],
})
export class VocabulariesModule {}
