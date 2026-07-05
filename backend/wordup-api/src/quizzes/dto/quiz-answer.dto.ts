import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsUUID, MaxLength } from 'class-validator';

export class QuizAnswerDto {
  @ApiProperty({ example: '00000000-0000-0000-0000-000000000000' })
  @IsUUID()
  questionId!: string;

  @ApiProperty({ example: 'B' })
  @IsString()
  @MaxLength(10)
  selectedAnswer!: string;
}
