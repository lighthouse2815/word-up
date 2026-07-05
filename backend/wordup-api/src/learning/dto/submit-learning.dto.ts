import { ApiProperty } from '@nestjs/swagger';
import { WordStatus } from '@prisma/client';
import { IsBoolean, IsIn, IsUUID } from 'class-validator';

const LEARNING_SUBMIT_STATUSES = [
  WordStatus.LEARNING,
  WordStatus.REMEMBERED,
  WordStatus.DIFFICULT,
] as const;

export class SubmitLearningDto {
  @ApiProperty({ example: '00000000-0000-0000-0000-000000000000' })
  @IsUUID()
  vocabularyId!: string;

  @ApiProperty({
    enum: LEARNING_SUBMIT_STATUSES,
    example: WordStatus.REMEMBERED,
  })
  @IsIn(LEARNING_SUBMIT_STATUSES)
  status!: WordStatus;

  @ApiProperty({ example: true })
  @IsBoolean()
  isCorrect!: boolean;
}
