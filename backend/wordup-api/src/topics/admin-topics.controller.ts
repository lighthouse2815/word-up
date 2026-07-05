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
import { CreateTopicDto } from './dto/create-topic.dto';
import { UpdateTopicDto } from './dto/update-topic.dto';
import { TopicsService } from './topics.service';

@ApiTags('Admin', 'Topics')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
@Controller('admin/topics')
export class AdminTopicsController {
  constructor(private readonly topicsService: TopicsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a topic (admin only)' })
  async create(@Body() createTopicDto: CreateTopicDto) {
    const data = await this.topicsService.create(createTopicDto);

    return {
      success: true as const,
      message: 'Topic created successfully',
      data,
    };
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a topic (admin only)' })
  async update(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() updateTopicDto: UpdateTopicDto,
  ) {
    const data = await this.topicsService.update(id, updateTopicDto);

    return {
      success: true as const,
      message: 'Topic updated successfully',
      data,
    };
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Soft delete a topic (admin only)' })
  async remove(@Param('id', new ParseUUIDPipe()) id: string) {
    const data = await this.topicsService.softDelete(id);

    return {
      success: true as const,
      message: 'Topic deleted successfully',
      data,
    };
  }
}
