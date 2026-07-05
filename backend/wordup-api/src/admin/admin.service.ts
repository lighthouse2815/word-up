import { Injectable } from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  async getStatistics() {
    const [
      totalUsers,
      totalTopics,
      totalVocabularies,
      totalQuizzes,
      totalGames,
      totalStudyLogs,
    ] = await this.prisma.$transaction([
      this.prisma.user.count(),
      this.prisma.topic.count(),
      this.prisma.vocabulary.count(),
      this.prisma.quiz.count(),
      this.prisma.matchingGame.count(),
      this.prisma.studyLog.count(),
    ]);

    return {
      totalUsers,
      totalTopics,
      totalVocabularies,
      totalQuizzes,
      totalGames,
      totalStudyLogs,
    };
  }
}
