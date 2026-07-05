import { Transform } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, MaxLength } from 'class-validator';

export class UpdateFavoriteNoteDto {
  @ApiProperty({
    example: 'Useful for tomorrow review session.',
    description: 'Note for the current user favorite entry.',
  })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MaxLength(1000)
  note!: string;

  @ApiPropertyOptional({
    example: 'Travel Essentials',
    description: 'Optional collection name for the current user favorite entry.',
  })
  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MaxLength(255)
  collectionName?: string;
}
