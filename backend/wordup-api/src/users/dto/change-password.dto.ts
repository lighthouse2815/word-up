import { ApiProperty } from '@nestjs/swagger';
import { IsString, MaxLength, MinLength } from 'class-validator';

export class ChangePasswordDto {
  @ApiProperty({ example: '123456', minLength: 6 })
  @IsString()
  @MinLength(6)
  @MaxLength(72)
  oldPassword!: string;

  @ApiProperty({ example: '654321', minLength: 6 })
  @IsString()
  @MinLength(6)
  @MaxLength(72)
  newPassword!: string;
}
