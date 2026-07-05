import { ApiProperty } from '@nestjs/swagger';
import { IsIn } from 'class-validator';

export class RespondFriendRequestDto {
  @ApiProperty({
    enum: ['ACCEPT', 'DECLINE'],
    example: 'ACCEPT',
  })
  @IsIn(['ACCEPT', 'DECLINE'])
  action!: 'ACCEPT' | 'DECLINE';
}
