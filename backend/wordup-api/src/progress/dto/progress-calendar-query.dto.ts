import { Transform } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsOptional } from 'class-validator';

export class ProgressCalendarQueryDto {
  @ApiPropertyOptional({
    example: '2026-07-01',
    description: 'Start date filter in ISO format. Inclusive.',
  })
  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsDateString()
  from?: string;

  @ApiPropertyOptional({
    example: '2026-07-03',
    description: 'End date filter in ISO format. Inclusive.',
  })
  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsDateString()
  to?: string;
}
