import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';

import {
  AuthenticatedUser,
  CurrentUser,
} from '../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { QuizQueryDto } from './dto/quiz-query.dto';
import { SubmitQuizDto } from './dto/submit-quiz.dto';
import { QuizzesService } from './quizzes.service';

@ApiTags('Quizzes')
@Controller('quizzes')
export class QuizzesController {
  constructor(private readonly quizzesService: QuizzesService) {}

  @Get()
  @ApiOperation({ summary: 'Get active quizzes with filters and pagination' })
  @ApiQuery({
    name: 'topicId',
    required: false,
    type: String,
    description: 'Filter quizzes by topic id.',
    example: '00000000-0000-0000-0000-000000000000',
  })
  @ApiQuery({
    name: 'level',
    required: false,
    type: String,
    description: 'Filter quizzes by level.',
    example: 'A2',
  })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: 'Page number, default is 1.',
    example: 1,
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Page size, default is 10.',
    example: 10,
  })
  async findAll(@Query() query: QuizQueryDto) {
    const data = await this.quizzesService.findAll(query);

    return {
      success: true as const,
      message: 'Quizzes retrieved successfully',
      data,
    };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get quiz detail with questions but without correct answers' })
  @ApiParam({ name: 'id', description: 'Quiz id', format: 'uuid' })
  async findOne(@Param('id', new ParseUUIDPipe()) id: string) {
    const data = await this.quizzesService.findOne(id);

    return {
      success: true as const,
      message: 'Quiz retrieved successfully',
      data,
    };
  }

  @Post(':id/submit')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Submit a quiz attempt for the current user' })
  @ApiParam({ name: 'id', description: 'Quiz id', format: 'uuid' })
  async submit(
    @CurrentUser('id') userId: AuthenticatedUser['id'],
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() submitQuizDto: SubmitQuizDto,
  ) {
    const data = await this.quizzesService.submit(userId, id, submitQuizDto);

    return {
      success: true as const,
      message: 'Quiz submitted successfully',
      data,
    };
  }
}
