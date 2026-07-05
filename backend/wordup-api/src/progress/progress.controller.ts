import {
  Controller,
  Get,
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
import { LeaderboardQueryDto } from './dto/leaderboard-query.dto';
import { ProgressCalendarQueryDto } from './dto/progress-calendar-query.dto';
import { ProgressService } from './progress.service';

@ApiTags('Progress')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('progress')
export class ProgressController {
  constructor(private readonly progressService: ProgressService) {}

  @Get('overview')
  @ApiOperation({ summary: 'Get progress overview for the current user' })
  async getOverview(@CurrentUser('id') userId: AuthenticatedUser['id']) {
    const data = await this.progressService.getOverview(userId);

    return {
      success: true as const,
      message: 'Progress overview retrieved successfully',
      data,
    };
  }

  @Get('calendar')
  @ApiOperation({ summary: 'Get progress calendar entries for the current user' })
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
  async getCalendar(
    @CurrentUser('id') userId: AuthenticatedUser['id'],
    @Query() query: ProgressCalendarQueryDto,
  ) {
    const data = await this.progressService.getCalendar(userId, query);

    return {
      success: true as const,
      message: 'Progress calendar retrieved successfully',
      data,
    };
  }

  @Get('topics')
  @ApiOperation({ summary: 'Get progress by active topic for the current user' })
  async getTopics(@CurrentUser('id') userId: AuthenticatedUser['id']) {
    const data = await this.progressService.getTopics(userId);

    return {
      success: true as const,
      message: 'Topic progress retrieved successfully',
      data,
    };
  }

  @Get('achievements')
  @ApiOperation({ summary: 'Get achievements status for the current user' })
  async getAchievements(@CurrentUser('id') userId: AuthenticatedUser['id']) {
    const data = await this.progressService.getAchievements(userId);

    return {
      success: true as const,
      message: 'Achievements retrieved successfully',
      data,
    };
  }

  @Get('leaderboard')
  @ApiOperation({ summary: 'Get the XP leaderboard for active student users' })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Maximum number of ranked student users to return.',
    example: 20,
  })
  async getLeaderboard(
    @CurrentUser('id') userId: AuthenticatedUser['id'],
    @Query() query: LeaderboardQueryDto,
  ) {
    const data = await this.progressService.getLeaderboard(userId, query);

    return {
      success: true as const,
      message: 'Leaderboard retrieved successfully',
      data,
    };
  }
}
