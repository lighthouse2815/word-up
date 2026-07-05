import { Transform } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { QuestionType } from '@prisma/client';
import {
  IsEnum,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

export class AdminQuizQuestionDto {
  @ApiProperty({ example: 'What is the meaning of "apple"?' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MinLength(1)
  @MaxLength(1000)
  questionText!: string;

  @ApiProperty({
    enum: QuestionType,
    example: QuestionType.CHOOSE_MEANING,
  })
  @IsEnum(QuestionType)
  questionType!: QuestionType;

  @ApiProperty({ example: 'A fruit' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MinLength(1)
  @MaxLength(500)
  optionA!: string;

  @ApiProperty({ example: 'A vehicle' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MinLength(1)
  @MaxLength(500)
  optionB!: string;

  @ApiProperty({ example: 'A country' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MinLength(1)
  @MaxLength(500)
  optionC!: string;

  @ApiProperty({ example: 'A building' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MinLength(1)
  @MaxLength(500)
  optionD!: string;

  @ApiProperty({
    example: 'A',
    description: 'Correct option key. Accepted values: A, B, C, D.',
  })
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim().toUpperCase() : value,
  )
  @IsString()
  @Matches(/^[ABCD]$/, {
    message: 'correctAnswer must be one of A, B, C, or D',
  })
  correctAnswer!: string;

  @ApiPropertyOptional({ example: 'Apple means a fruit.' })
  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MaxLength(2000)
  explanation?: string | null;
}
