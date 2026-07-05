import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, WordStatus } from '@prisma/client';

import { PrismaService } from '../prisma/prisma.service';
import { DueReviewsQueryDto } from './dto/due-reviews-query.dto';
import { ReviewResult, SubmitReviewDto } from './dto/submit-review.dto';

const reviewTopicSelect = {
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

const reviewExampleSelect = {
  id: true,
  exampleEnglish: true,
  exampleVietnamese: true,
  audioUrl: true,
  createdAt: true,
} satisfies Prisma.VocabularyExampleSelect;

const reviewProgressSelect = {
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
export class ReviewsService {
  constructor(private readonly prisma: PrismaService) {}

  async getDue(userId: string, query: DueReviewsQueryDto) {
    const limit = query.limit ?? 20;
    const now = new Date();

    const progresses = await this.prisma.userVocabularyProgress.findMany({
      where: {
        userId,
        nextReviewAt: {
          lte: now,
        },
        vocabulary: {
          is: {
            isActive: true,
            topic: {
              is: {
                isActive: true,
              },
            },
          },
        },
      },
      orderBy: [{ nextReviewAt: 'asc' }, { updatedAt: 'asc' }],
      take: limit,
      include: {
        vocabulary: {
          include: {
            topic: {
              select: reviewTopicSelect,
            },
            examples: {
              select: reviewExampleSelect,
              orderBy: {
                createdAt: 'asc',
              },
            },
          },
        },
      },
    });

    return {
      total: progresses.length,
      limit,
      items: progresses.map((progress) => ({
        id: progress.vocabulary.id,
        word: progress.vocabulary.word,
        phonetic: progress.vocabulary.phonetic,
        partOfSpeech: progress.vocabulary.partOfSpeech,
        vietnameseMeaning: progress.vocabulary.vietnameseMeaning,
        englishDefinition: progress.vocabulary.englishDefinition,
        audioUrl: progress.vocabulary.audioUrl,
        imageUrl: progress.vocabulary.imageUrl,
        level: progress.vocabulary.level,
        difficulty: progress.vocabulary.difficulty,
        topicId: progress.vocabulary.topicId,
        isActive: progress.vocabulary.isActive,
        createdAt: progress.vocabulary.createdAt,
        updatedAt: progress.vocabulary.updatedAt,
        topic: progress.vocabulary.topic,
        examples: progress.vocabulary.examples,
        progress: {
          id: progress.id,
          userId: progress.userId,
          vocabularyId: progress.vocabularyId,
          status: progress.status,
          reviewCount: progress.reviewCount,
          correctCount: progress.correctCount,
          wrongCount: progress.wrongCount,
          easeLevel: progress.easeLevel,
          lastReviewedAt: progress.lastReviewedAt,
          nextReviewAt: progress.nextReviewAt,
          createdAt: progress.createdAt,
          updatedAt: progress.updatedAt,
        },
      })),
    };
  }

  async submit(userId: string, submitReviewDto: SubmitReviewDto) {
    await this.findActiveVocabularyOrThrow(submitReviewDto.vocabularyId);

    const now = new Date();
    const nextReviewAt = this.addDays(now, this.resolveReviewIntervalDays(submitReviewDto.result));
    const today = this.startOfDay(now);
    const xpEarned = this.resolveReviewXp(submitReviewDto.result);
    const status = this.resolveProgressStatus(submitReviewDto.result);

    return this.prisma.$transaction(async (tx) => {
      const existingProgress = await tx.userVocabularyProgress.findUnique({
        where: {
          userId_vocabularyId: {
            userId,
            vocabularyId: submitReviewDto.vocabularyId,
          },
        },
      });

      const progress = existingProgress
        ? await tx.userVocabularyProgress.update({
            where: {
              userId_vocabularyId: {
                userId,
                vocabularyId: submitReviewDto.vocabularyId,
              },
            },
            data: {
              status,
              reviewCount: {
                increment: 1,
              },
              correctCount:
                submitReviewDto.result === ReviewResult.HARD
                  ? undefined
                  : {
                      increment: 1,
                    },
              wrongCount:
                submitReviewDto.result === ReviewResult.HARD
                  ? {
                      increment: 1,
                    }
                  : undefined,
              lastReviewedAt: now,
              nextReviewAt,
            },
            select: reviewProgressSelect,
          })
        : await tx.userVocabularyProgress.create({
            data: {
              userId,
              vocabularyId: submitReviewDto.vocabularyId,
              status,
              reviewCount: 1,
              correctCount: submitReviewDto.result === ReviewResult.HARD ? 0 : 1,
              wrongCount: submitReviewDto.result === ReviewResult.HARD ? 1 : 0,
              lastReviewedAt: now,
              nextReviewAt,
            },
            select: reviewProgressSelect,
          });

      await this.updateTodayStudyLog(tx, userId, today, xpEarned);

      await tx.user.update({
        where: { id: userId },
        data: {
          totalXp: {
            increment: xpEarned,
          },
        },
      });

      return {
        progress,
        xpEarned,
      };
    });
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
    xpEarned: number,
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
          wordsReviewed: {
            increment: 1,
          },
          xpEarned: {
            increment: xpEarned,
          },
        },
      });
    }

    return tx.studyLog.create({
      data: {
        userId,
        date,
        newWordsLearned: 0,
        wordsReviewed: 1,
        quizzesDone: 0,
        gamesPlayed: 0,
        xpEarned,
      },
    });
  }

  private resolveProgressStatus(result: ReviewResult): WordStatus {
    switch (result) {
      case ReviewResult.HARD:
        return WordStatus.DIFFICULT;
      case ReviewResult.GOOD:
        return WordStatus.LEARNING;
      case ReviewResult.EASY:
        return WordStatus.REMEMBERED;
    }
  }

  private resolveReviewIntervalDays(result: ReviewResult): number {
    switch (result) {
      case ReviewResult.HARD:
        return 1;
      case ReviewResult.GOOD:
        return 3;
      case ReviewResult.EASY:
        return 7;
    }
  }

  private resolveReviewXp(result: ReviewResult): number {
    switch (result) {
      case ReviewResult.HARD:
        return 1;
      case ReviewResult.GOOD:
        return 3;
      case ReviewResult.EASY:
        return 5;
    }
  }

  private startOfDay(date: Date): Date {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
  }

  private addDays(date: Date, amount: number): Date {
    const next = new Date(date);
    next.setDate(next.getDate() + amount);
    return next;
  }
}
