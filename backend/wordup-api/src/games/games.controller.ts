import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';

import {
  AuthenticatedUser,
  CurrentUser,
} from '../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { MatchingGameQueryDto } from './dto/matching-game-query.dto';
import { SubmitMatchingGameDto } from './dto/submit-matching-game.dto';
import { GamesService } from './games.service';

@ApiTags('Games')
@Controller('games')
export class GamesController {
  constructor(private readonly gamesService: GamesService) {}

  @Get('matching')
  @ApiOperation({ summary: 'Get active matching games with filters and pagination' })
  @ApiQuery({
    name: 'topicId',
    required: false,
    type: String,
    description: 'Filter games by topic id.',
    example: '00000000-0000-0000-0000-000000000000',
  })
  @ApiQuery({
    name: 'level',
    required: false,
    type: String,
    description: 'Filter games by level.',
    example: 'A1',
  })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: 'Page number, default is 1.',
    example: 1,
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Page size, default is 10.',
    example: 10,
  })
  async findAll(@Query() query: MatchingGameQueryDto) {
    const data = await this.gamesService.findAll(query);

    return {
      success: true as const,
      message: 'Matching games retrieved successfully',
      data,
    };
  }

  @Get('matching/:id')
  @ApiOperation({ summary: 'Get matching game detail with items' })
  @ApiParam({ name: 'id', description: 'Matching game id', format: 'uuid' })
  async findOne(@Param('id', new ParseUUIDPipe()) id: string) {
    const data = await this.gamesService.findOne(id);

    return {
      success: true as const,
      message: 'Matching game retrieved successfully',
      data,
    };
  }

  @Post('matching/:id/submit')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Submit a matching game result for the current user' })
  @ApiParam({ name: 'id', description: 'Matching game id', format: 'uuid' })
  async submit(
    @CurrentUser('id') userId: AuthenticatedUser['id'],
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() submitMatchingGameDto: SubmitMatchingGameDto,
  ) {
    const data = await this.gamesService.submit(userId, id, submitMatchingGameDto);

    return {
      success: true as const,
      message: 'Matching game submitted successfully',
      data,
    };
  }
}
