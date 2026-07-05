import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsOptional, Max, Min } from 'class-validator';

export class ChatMessagesQueryDto {
  @ApiPropertyOptional({
    description: 'Maximum number of latest chat messages to return.',
    example: 40,
    default: 40,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number;
}
