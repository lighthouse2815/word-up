import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiBody, ApiOperation, ApiTags } from '@nestjs/swagger';

import { ExplainWordDto } from './dto/explain-word.dto';
import { AiService } from './ai.service';

@ApiTags('AI')
@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('explain-word')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Return a mock explanation for a word in Vietnamese' })
  @ApiBody({ type: ExplainWordDto })
  async explainWord(@Body() explainWordDto: ExplainWordDto) {
    const data = await this.aiService.explainWord(explainWordDto.word);

    return {
      success: true as const,
      message: 'Word explanation generated successfully',
      data,
    };
  }
}
