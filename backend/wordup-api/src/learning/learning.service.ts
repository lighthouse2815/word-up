import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, WordStatus } from '@prisma/client';

import type { AuthenticatedUser } from '../common/decorators/current-user.decorator';
import { PrismaService } from '../prisma/prisma.service';
import { LearningHistoryQueryDto } from './dto/learning-history-query.dto';
import { SubmitLearningDto } from './dto/submit-learning.dto';

const topicSelect = {
  id: true,
  name: true,
  description: true,
  iconUrl: true,
  color: true,
  level: true,
  sortOrder: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.TopicSelect;

const exampleSelect = {
  id: true,
  exampleEnglish: true,
  exampleVietnamese: true,
  audioUrl: true,
  createdAt: true,
} satisfies Prisma.VocabularyExampleSelect;

const progressSelect = {
  id: true,
  userId: true,
  vocabularyId: true,
  status: true,
  reviewCount: true,
  correctCount: true,
  wrongCount: true,
  easeLevel: true,
  lastReviewedAt: true,
  nextReviewAt: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.UserVocabularyProgressSelect;

@Injectable()
export class LearningService {
  constructor(private readonly prisma: PrismaService) {}

  async getToday(currentUser: AuthenticatedUser) {
    const dailyGoal = Math.max(currentUser.dailyGoal ?? 0, 0);

    if (dailyGoal === 0) {
      return {
        dailyGoal,
        total: 0,
        items: [],
      };
    }

    const newWords = await this.prisma.vocabulary.findMany({
      where: {
        isActive: true,
        topic: {
          is: {
            isActive: true,
          },
        },
        progresses: {
          none: {
            userId: currentUser.id,
          },
        },
      },
      orderBy: [{ word: 'asc' }, { createdAt: 'asc' }],
      take: dailyGoal,
      include: this.buildLearningVocabularyInclude(currentUser.id),
    });

    const remaining = dailyGoal - newWords.length;
    const reviewWords =
      remaining > 0
        ? await this.prisma.vocabulary.findMany({
            where: {
              isActive: true,
              topic: {
                is: {
                  isActive: true,
                },
              },
              progresses: {
                some: {
                  userId: currentUser.id,
                  status: {
                    in: [WordStatus.LEARNING, WordStatus.DIFFICULT],
                  },
                },
              },
            },
            orderBy: [{ word: 'asc' }, { createdAt: 'asc' }],
            take: remaining,
            include: this.buildLearningVocabularyInclude(currentUser.id),
          })
        : [];

    const items = [...newWords, ...reviewWords].map((vocabulary) =>
      this.toLearningItem(vocabulary),
    );

    return {
      dailyGoal,
      total: items.length,
      items,
    };
  }

  async submit(userId: string, submitLearningDto: SubmitLearningDto) {
    await this.findActiveVocabularyOrThrow(submitLearningDto.vocabularyId);

    const now = new Date();
    const nextReviewAt = this.addDays(now, this.resolveLearningIntervalDays(submitLearningDto.status));
    const today = this.startOfDay(now);

    return this.prisma.$transaction(async (tx) => {
      const existingProgress = await tx.userVocabularyProgress.findUnique({
        where: {
          userId_vocabularyId: {
            userId,
            vocabularyId: submitLearningDto.vocabularyId,
          },
        },
      });

      const isNewProgress = !existingProgress;
      const xpEarned =
        (isNewProgress ? 5 : 0) +
        (submitLearningDto.isCorrect ? 3 : 0) +
        (submitLearningDto.status === WordStatus.REMEMBERED ? 2 : 0);

      const progress = existingProgress
        ? await tx.userVocabularyProgress.update({
            where: {
              userId_vocabularyId: {
                userId,
                vocabularyId: submitLearningDto.vocabularyId,
              },
            },
            data: {
              status: submitLearningDto.status,
              reviewCount: {
                increment: 1,
              },
              correctCount: submitLearningDto.isCorrect
                ? {
                    increment: 1,
                  }
                : undefined,
              wrongCount: !submitLearningDto.isCorrect
                ? {
                    increment: 1,
                  }
                : undefined,
              lastReviewedAt: now,
              nextReviewAt,
            },
            select: progressSelect,
          })
        : await tx.userVocabularyProgress.create({
            data: {
              userId,
              vocabularyId: submitLearningDto.vocabularyId,
              status: submitLearningDto.status,
              reviewCount: 1,
              correctCount: submitLearningDto.isCorrect ? 1 : 0,
              wrongCount: submitLearningDto.isCorrect ? 0 : 1,
              lastReviewedAt: now,
              nextReviewAt,
            },
            select: progressSelect,
          });

      await this.updateTodayStudyLog(tx, userId, today, {
        newWordsLearned: isNewProgress ? 1 : 0,
        wordsReviewed: isNewProgress ? 0 : 1,
        xpEarned,
      });

      if (xpEarned > 0) {
        await tx.user.update({
          where: { id: userId },
          data: {
            totalXp: {
              increment: xpEarned,
            },
          },
        });
      }

      return {
        progress,
        xpEarned,
      };
    });
  }

  async getHistory(userId: string, query: LearningHistoryQueryDto) {
    const where: Prisma.StudyLogWhereInput = {
      userId,
    };

    if (query.from || query.to) {
      const dateFilter: Prisma.DateTimeFilter = {};

      if (query.from) {
        dateFilter.gte = this.startOfDay(new Date(query.from));
      }

      if (query.to) {
        dateFilter.lte = this.endOfDay(new Date(query.to));
      }

      if (dateFilter.gte && dateFilter.lte && dateFilter.gte > dateFilter.lte) {
        throw new BadRequestException('The from date must be earlier than or equal to the to date');
      }

      where.date = dateFilter;
    }

    return this.prisma.studyLog.findMany({
      where,
      orderBy: [{ date: 'desc' }, { createdAt: 'desc' }],
      select: {
        id: true,
        date: true,
        newWordsLearned: true,
        wordsReviewed: true,
        quizzesDone: true,
        gamesPlayed: true,
        xpEarned: true,
      },
    });
  }

  private buildLearningVocabularyInclude(userId: string) {
    return {
      topic: {
        select: topicSelect,
      },
      examples: {
        select: exampleSelect,
        orderBy: {
          createdAt: 'asc' as const,
        },
      },
      progresses: {
        where: {
          userId,
        },
        take: 1,
        select: progressSelect,
      },
    };
  }

  private toLearningItem(
    vocabulary: Prisma.VocabularyGetPayload<{
      include: ReturnType<LearningService['buildLearningVocabularyInclude']>;
    }>,
  ) {
    const { progresses, ...rest } = vocabulary;

    return {
      ...rest,
      progress: progresses[0] ?? null,
    };
  }

  private async findActiveVocabularyOrThrow(vocabularyId: string) {
    const vocabulary = await this.prisma.vocabulary.findFirst({
      where: {
        id: vocabularyId,
        isActive: true,
        topic: {
          is: {
            isActive: true,
          },
        },
      },
      select: {
        id: true,
      },
    });

    if (!vocabulary) {
      throw new NotFoundException('Vocabulary not found');
    }

    return vocabulary;
  }

  private async updateTodayStudyLog(
    tx: Prisma.TransactionClient,
    userId: string,
    date: Date,
    increments: {
      newWordsLearned: number;
      wordsReviewed: number;
      xpEarned: number;
    },
  ) {
    const nextDay = this.addDays(date, 1);
    const existingStudyLog = await tx.studyLog.findFirst({
      where: {
        userId,
        date: {
          gte: date,
          lt: nextDay,
        },
      },
      orderBy: {
        createdAt: 'asc',
      },
    });

    if (existingStudyLog) {
      return tx.studyLog.update({
        where: { id: existingStudyLog.id },
        data: {
          newWordsLearned: {
            increment: increments.newWordsLearned,
          },
          wordsReviewed: {
            increment: increments.wordsReviewed,
          },
          xpEarned: {
            increment: increments.xpEarned,
          },
        },
      });
    }

    return tx.studyLog.create({
      data: {
        userId,
        date,
        newWordsLearned: increments.newWordsLearned,
        wordsReviewed: increments.wordsReviewed,
        quizzesDone: 0,
        gamesPlayed: 0,
        xpEarned: increments.xpEarned,
      },
    });
  }

  private resolveLearningIntervalDays(status: WordStatus): number {
    switch (status) {
      case WordStatus.DIFFICULT:
        return 1;
      case WordStatus.LEARNING:
        return 3;
      case WordStatus.REMEMBERED:
        return 7;
      default:
        return 3;
    }
  }

  private startOfDay(date: Date): Date {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
  }

  private endOfDay(date: Date): Date {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 23, 59, 59, 999);
  }

  private addDays(date: Date, amount: number): Date {
    const next = new Date(date);
    next.setDate(next.getDate() + amount);
    return next;
  }
}
