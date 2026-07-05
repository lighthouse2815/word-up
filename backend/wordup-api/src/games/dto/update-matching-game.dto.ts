import { PartialType } from '@nestjs/swagger';

import { CreateMatchingGameDto } from './create-matching-game.dto';

export class UpdateMatchingGameDto extends PartialType(CreateMatchingGameDto) {}
