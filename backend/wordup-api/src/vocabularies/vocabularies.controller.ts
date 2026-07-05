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
import { VocabularyQueryDto } from './dto/vocabulary-query.dto';
import { VocabulariesService } from './vocabularies.service';

@Public()
@ApiTags('Vocabularies')
@Controller('vocabularies')
export class VocabulariesController {
  constructor(private readonly vocabulariesService: VocabulariesService) {}

  @Get()
  @ApiOperation({ summary: 'Get public vocabularies with search, filter, and pagination' })
  @ApiQuery({
    name: 'keyword',
    required: false,
    type: String,
    description: 'Search keyword across word, vietnameseMeaning, and englishDefinition',
    example: 'curious',
  })
  @ApiQuery({
    name: 'topicId',
    required: false,
    type: String,
    description: 'Filter by topic id',
    example: '00000000-0000-0000-0000-000000000000',
  })
  @ApiQuery({
    name: 'level',
    required: false,
    type: String,
    description: 'Filter by vocabulary level',
    example: 'A2',
  })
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
  async findAll(@Query() query: VocabularyQueryDto) {
    const data = await this.vocabulariesService.findAllPublic(query);

    return {
      success: true as const,
      message: 'Vocabularies retrieved successfully',
      data,
    };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get vocabulary details by id with topic and examples' })
  @ApiParam({ name: 'id', description: 'Vocabulary id', format: 'uuid' })
  async findOne(@Param('id', new ParseUUIDPipe()) id: string) {
    const data = await this.vocabulariesService.findOnePublic(id);

    return {
      success: true as const,
      message: 'Vocabulary retrieved successfully',
      data,
    };
  }
}
