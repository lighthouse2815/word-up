import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsString, MaxLength, ValidateNested } from 'class-validator';

class MatchingPairDto {
  @ApiProperty({ example: 'recipe' })
  @IsString()
  @MaxLength(255)
  word!: string;

  @ApiProperty({ example: 'cong thuc nau an' })
  @IsString()
  @MaxLength(255)
  meaning!: string;
}

export class SubmitMatchingGameDto {
  @ApiProperty({
    type: [MatchingPairDto],
    description: 'Submitted word-meaning pairs for the matching game.',
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MatchingPairDto)
  pairs!: MatchingPairDto[];
}
