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
import { CreateQuizDto } from './dto/create-quiz.dto';
import { UpdateQuizDto } from './dto/update-quiz.dto';
import { QuizzesService } from './quizzes.service';

@ApiTags('Admin', 'Quizzes')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
@Controller('admin/quizzes')
export class AdminQuizzesController {
  constructor(private readonly quizzesService: QuizzesService) {}

  @Post()
  @ApiOperation({ summary: 'Create a quiz with questions (admin only)' })
  async create(@Body() createQuizDto: CreateQuizDto) {
    const data = await this.quizzesService.create(createQuizDto);

    return {
      success: true as const,
      message: 'Quiz created successfully',
      data,
    };
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a quiz and optionally replace questions (admin only)' })
  @ApiParam({ name: 'id', description: 'Quiz id', format: 'uuid' })
  async update(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() updateQuizDto: UpdateQuizDto,
  ) {
    const data = await this.quizzesService.update(id, updateQuizDto);

    return {
      success: true as const,
      message: 'Quiz updated successfully',
      data,
    };
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Soft delete a quiz (admin only)' })
  @ApiParam({ name: 'id', description: 'Quiz id', format: 'uuid' })
  async remove(@Param('id', new ParseUUIDPipe()) id: string) {
    const data = await this.quizzesService.softDelete(id);

    return {
      success: true as const,
      message: 'Quiz deleted successfully',
      data,
    };
  }
}
