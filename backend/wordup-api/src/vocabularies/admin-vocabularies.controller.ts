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
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';

import { Roles } from '../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { CreateVocabularyDto } from './dto/create-vocabulary.dto';
import { UpdateVocabularyDto } from './dto/update-vocabulary.dto';
import { VocabulariesService } from './vocabularies.service';

@ApiTags('Admin', 'Vocabularies')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
@Controller('admin/vocabularies')
export class AdminVocabulariesController {
  constructor(private readonly vocabulariesService: VocabulariesService) {}

  @Post()
  @ApiOperation({ summary: 'Create a vocabulary with examples (admin only)' })
  async create(@Body() createVocabularyDto: CreateVocabularyDto) {
    const data = await this.vocabulariesService.create(createVocabularyDto);

    return {
      success: true as const,
      message: 'Vocabulary created successfully',
      data,
    };
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a vocabulary and its examples (admin only)' })
  async update(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() updateVocabularyDto: UpdateVocabularyDto,
  ) {
    const data = await this.vocabulariesService.update(id, updateVocabularyDto);

    return {
      success: true as const,
      message: 'Vocabulary updated successfully',
      data,
    };
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Soft delete a vocabulary (admin only)' })
  async remove(@Param('id', new ParseUUIDPipe()) id: string) {
    const data = await this.vocabulariesService.softDelete(id);

    return {
      success: true as const,
      message: 'Vocabulary deleted successfully',
      data,
    };
  }
}
