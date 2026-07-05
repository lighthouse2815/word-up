import { Transform } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';

import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';

export class AdminUserQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({
    example: 'student',
    description: 'Search users by full name or email.',
  })
  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MaxLength(120)
  keyword?: string;

  @ApiPropertyOptional({
    enum: Role,
    description: 'Filter users by role.',
  })
  @IsOptional()
  @IsEnum(Role)
  role?: Role;
}
