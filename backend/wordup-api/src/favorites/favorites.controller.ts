import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';

import {
  AuthenticatedUser,
  CurrentUser,
} from '../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { UpdateFavoriteNoteDto } from './dto/update-favorite-note.dto';
import { FavoritesService } from './favorites.service';

@ApiTags('Favorites')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('favorites')
export class FavoritesController {
  constructor(private readonly favoritesService: FavoritesService) {}

  @Get()
  @ApiOperation({ summary: 'Get current user favorites' })
  async findAll(@CurrentUser('id') userId: AuthenticatedUser['id']) {
    const data = await this.favoritesService.findAll(userId);

    return {
      success: true as const,
      message: 'Favorites retrieved successfully',
      data,
    };
  }

  @Post(':vocabularyId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Add a vocabulary to current user favorites' })
  async create(
    @CurrentUser('id') userId: AuthenticatedUser['id'],
    @Param('vocabularyId', new ParseUUIDPipe()) vocabularyId: string,
  ) {
    const { favorite, created } = await this.favoritesService.create(userId, vocabularyId);

    return {
      success: true as const,
      message: created
        ? 'Favorite created successfully'
        : 'Vocabulary is already in favorites',
      data: favorite,
    };
  }

  @Patch(':vocabularyId/note')
  @ApiOperation({ summary: 'Update note and collection for current user favorite' })
  async updateNote(
    @CurrentUser('id') userId: AuthenticatedUser['id'],
    @Param('vocabularyId', new ParseUUIDPipe()) vocabularyId: string,
    @Body() updateFavoriteNoteDto: UpdateFavoriteNoteDto,
  ) {
    const data = await this.favoritesService.updateNote(
      userId,
      vocabularyId,
      updateFavoriteNoteDto,
    );

    return {
      success: true as const,
      message: 'Favorite note updated successfully',
      data,
    };
  }

  @Delete(':vocabularyId')
  @ApiOperation({ summary: 'Delete current user favorite by vocabulary id' })
  async remove(
    @CurrentUser('id') userId: AuthenticatedUser['id'],
    @Param('vocabularyId', new ParseUUIDPipe()) vocabularyId: string,
  ) {
    const data = await this.favoritesService.remove(userId, vocabularyId);

    return {
      success: true as const,
      message: 'Favorite deleted successfully',
      data,
    };
  }
}
