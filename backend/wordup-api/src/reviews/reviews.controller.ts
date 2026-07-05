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
import { DueReviewsQueryDto } from './dto/due-reviews-query.dto';
import { SubmitReviewDto } from './dto/submit-review.dto';
import { ReviewsService } from './reviews.service';

@ApiTags('Reviews')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('reviews')
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  @Get('due')
  @ApiOperation({ summary: 'Get due review words for the current user' })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Maximum number of due review items to return.',
    example: 20,
  })
  async getDue(
    @CurrentUser('id') userId: AuthenticatedUser['id'],
    @Query() query: DueReviewsQueryDto,
  ) {
    const data = await this.reviewsService.getDue(userId, query);

    return {
      success: true as const,
      message: 'Due reviews retrieved successfully',
      data,
    };
  }

  @Post('submit')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Submit a review result for the current user' })
  async submit(
    @CurrentUser('id') userId: AuthenticatedUser['id'],
    @Body() submitReviewDto: SubmitReviewDto,
  ) {
    const data = await this.reviewsService.submit(userId, submitReviewDto);

    return {
      success: true as const,
      message: 'Review submitted successfully',
      data,
    };
  }
}
