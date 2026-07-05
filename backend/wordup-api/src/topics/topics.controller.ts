import {
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Query,
} from '@nestjs/common';
import {
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';

import { Public } from '../common/decorators/public.decorator';
import { PaginationQueryDto } from '../common/dto/pagination-query.dto';
import { TopicsService } from './topics.service';

@Public()
@ApiTags('Topics')
@Controller('topics')
export class TopicsController {
  constructor(private readonly topicsService: TopicsService) {}

  @Get()
  @ApiOperation({ summary: 'Get all active topics sorted by sortOrder ascending' })
  async findAll() {
    const data = await this.topicsService.findAllPublic();

    return {
      success: true as const,
      message: 'Topics retrieved successfully',
      data,
    };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get topic details by id' })
  @ApiParam({ name: 'id', description: 'Topic id', format: 'uuid' })
  async findOne(@Param('id', new ParseUUIDPipe()) id: string) {
    const data = await this.topicsService.findOnePublic(id);

    return {
      success: true as const,
      message: 'Topic retrieved successfully',
      data,
    };
  }

  @Get(':id/vocabularies')
  @ApiOperation({ summary: 'Get active vocabularies of a topic with pagination' })
  @ApiParam({ name: 'id', description: 'Topic id', format: 'uuid' })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: 'Page number, default is 1',
    example: 1,
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Page size, default is 10',
    example: 10,
  })
  async findVocabularies(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Query() paginationQueryDto: PaginationQueryDto,
  ) {
    const data = await this.topicsService.findPublicVocabularies(id, paginationQueryDto);

    return {
      success: true as const,
      message: 'Topic vocabularies retrieved successfully',
      data,
    };
  }
}
