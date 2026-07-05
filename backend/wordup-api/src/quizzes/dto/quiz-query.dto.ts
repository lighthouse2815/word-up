import { Transform } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsUUID, MaxLength } from 'class-validator';

import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';

export class QuizQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({
    example: '00000000-0000-0000-0000-000000000000',
    description: 'Filter quizzes by topic id.',
  })
  @IsOptional()
  @IsUUID()
  topicId?: string;

  @ApiPropertyOptional({
    example: 'A2',
    description: 'Filter quizzes by level.',
  })
  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MaxLength(20)
  level?: string;
}
