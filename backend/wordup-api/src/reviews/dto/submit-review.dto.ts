import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsUUID } from 'class-validator';

export enum ReviewResult {
  HARD = 'HARD',
  GOOD = 'GOOD',
  EASY = 'EASY',
}

export class SubmitReviewDto {
  @ApiProperty({ example: '00000000-0000-0000-0000-000000000000' })
  @IsUUID()
  vocabularyId!: string;

  @ApiProperty({ enum: ReviewResult, example: ReviewResult.GOOD })
  @IsEnum(ReviewResult)
  result!: ReviewResult;
}
