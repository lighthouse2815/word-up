import {
  Body,
  Controller,
  Delete,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { Role } from '@prisma/client';

import { Roles } from '../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { CreateMatchingGameDto } from './dto/create-matching-game.dto';
import { UpdateMatchingGameDto } from './dto/update-matching-game.dto';
import { GamesService } from './games.service';

@ApiTags('Admin', 'Games')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
@Controller('admin/games/matching')
export class AdminGamesController {
  constructor(private readonly gamesService: GamesService) {}

  @Post()
  @ApiOperation({ summary: 'Create a matching game with items (admin only)' })
  async create(@Body() createMatchingGameDto: CreateMatchingGameDto) {
    const data = await this.gamesService.create(createMatchingGameDto);

    return {
      success: true as const,
      message: 'Matching game created successfully',
      data,
    };
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a matching game and optionally replace items (admin only)' })
  @ApiParam({ name: 'id', description: 'Matching game id', format: 'uuid' })
  async update(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() updateMatchingGameDto: UpdateMatchingGameDto,
  ) {
    const data = await this.gamesService.update(id, updateMatchingGameDto);

    return {
      success: true as const,
      message: 'Matching game updated successfully',
      data,
    };
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Soft delete a matching game (admin only)' })
  @ApiParam({ name: 'id', description: 'Matching game id', format: 'uuid' })
  async remove(@Param('id', new ParseUUIDPipe()) id: string) {
    const data = await this.gamesService.softDelete(id);

    return {
      success: true as const,
      message: 'Matching game deleted successfully',
      data,
    };
  }
}
