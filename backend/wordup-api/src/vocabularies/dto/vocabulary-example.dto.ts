import { Transform } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class VocabularyExampleDto {
  @ApiProperty({ example: 'She is curious about how the machine works.' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MinLength(1)
  @MaxLength(1000)
  exampleEnglish!: string;

  @ApiProperty({ example: 'Co ay to mo ve cach cai may hoat dong.' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MinLength(1)
  @MaxLength(1000)
  exampleVietnamese!: string;

  @ApiPropertyOptional({ example: 'https://example.com/audio/curious-example.mp3' })
  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MaxLength(500)
  audioUrl?: string;
}
