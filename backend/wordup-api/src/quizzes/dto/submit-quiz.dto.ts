import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsInt, Min, ValidateNested } from 'class-validator';

import { QuizAnswerDto } from './quiz-answer.dto';

export class SubmitQuizDto {
  @ApiProperty({
    type: [QuizAnswerDto],
    description: 'Submitted answers for the quiz attempt.',
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => QuizAnswerDto)
  answers!: QuizAnswerDto[];

  @ApiProperty({
    example: 120,
    description: 'Duration in seconds for completing the quiz.',
  })
  @IsInt()
  @Min(0)
  durationSeconds!: number;
}
