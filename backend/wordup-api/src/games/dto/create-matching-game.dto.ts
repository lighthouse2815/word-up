import { Transform, Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  MinLength,
  ValidateNested,
} from 'class-validator';

import { MatchingGameItemDto } from './matching-game-item.dto';

export class CreateMatchingGameDto {
  @ApiProperty({ example: 'Basic Matching Game' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  title!: string;

  @ApiPropertyOptional({
    example: '00000000-0000-0000-0000-000000000000',
    nullable: true,
  })
  @IsOptional()
  @IsUUID()
  topicId?: string | null;

  @ApiPropertyOptional({ example: 'A1' })
  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MaxLength(20)
  level?: string | null;

  @ApiPropertyOptional({ example: true, default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiProperty({
    type: [MatchingGameItemDto],
    description: 'Items to create together with the matching game.',
  })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => MatchingGameItemDto)
  items!: MatchingGameItemDto[];
}
