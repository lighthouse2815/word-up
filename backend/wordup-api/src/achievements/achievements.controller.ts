import {
  Body,
  Controller,
  Delete,
  Get,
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
import { AchievementsService } from './achievements.service';
import { CreateAchievementDto } from './dto/create-achievement.dto';
import { UpdateAchievementDto } from './dto/update-achievement.dto';

@ApiTags('Admin', 'Achievements')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
@Controller('admin/achievements')
export class AchievementsController {
  constructor(private readonly achievementsService: AchievementsService) {}

  @Get()
  @ApiOperation({ summary: 'Get achievements (admin only)' })
  async findAll() {
    const data = await this.achievementsService.findAll();

    return {
      success: true as const,
      message: 'Achievements retrieved successfully',
      data,
    };
  }

  @Post()
  @ApiOperation({ summary: 'Create an achievement (admin only)' })
  async create(@Body() createAchievementDto: CreateAchievementDto) {
    const data = await this.achievementsService.create(createAchievementDto);

    return {
      success: true as const,
      message: 'Achievement created successfully',
      data,
    };
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update an achievement (admin only)' })
  @ApiParam({ name: 'id', description: 'Achievement id', format: 'uuid' })
  async update(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() updateAchievementDto: UpdateAchievementDto,
  ) {
    const data = await this.achievementsService.update(id, updateAchievementDto);

    return {
      success: true as const,
      message: 'Achievement updated successfully',
      data,
    };
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Soft delete an achievement (admin only)' })
  @ApiParam({ name: 'id', description: 'Achievement id', format: 'uuid' })
  async remove(@Param('id', new ParseUUIDPipe()) id: string) {
    const data = await this.achievementsService.softDelete(id);

    return {
      success: true as const,
      message: 'Achievement deleted successfully',
      data,
    };
  }
}
