import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';

import {
  AuthenticatedUser,
  CurrentUser,
} from '../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { LearningHistoryQueryDto } from './dto/learning-history-query.dto';
import { SubmitLearningDto } from './dto/submit-learning.dto';
import { LearningService } from './learning.service';

@ApiTags('Learning')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('learning')
export class LearningController {
  constructor(private readonly learningService: LearningService) {}

  @Get('today')
  @ApiOperation({ summary: 'Get today learning words for the current user' })
  async getToday(@CurrentUser() currentUser: AuthenticatedUser) {
    const data = await this.learningService.getToday(currentUser);

    return {
      success: true as const,
      message: 'Today learning items retrieved successfully',
      data,
    };
  }

  @Post('submit')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Submit a learning result for the current user' })
  async submit(
    @CurrentUser('id') userId: AuthenticatedUser['id'],
    @Body() submitLearningDto: SubmitLearningDto,
  ) {
    const data = await this.learningService.submit(userId, submitLearningDto);

    return {
      success: true as const,
      message: 'Learning progress submitted successfully',
      data,
    };
  }

  @Get('history')
  @ApiOperation({ summary: 'Get learning history for the current user' })
  @ApiQuery({
    name: 'from',
    required: false,
    type: String,
    description: 'Start date filter in ISO format. Inclusive.',
    example: '2026-07-01',
  })
  @ApiQuery({
    name: 'to',
    required: false,
    type: String,
    description: 'End date filter in ISO format. Inclusive.',
    example: '2026-07-03',
  })
  async getHistory(
    @CurrentUser('id') userId: AuthenticatedUser['id'],
    @Query() query: LearningHistoryQueryDto,
  ) {
    const data = await this.learningService.getHistory(userId, query);

    return {
      success: true as const,
      message: 'Learning history retrieved successfully',
      data,
    };
  }
}
