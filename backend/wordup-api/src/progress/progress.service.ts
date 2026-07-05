import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, Role } from '@prisma/client';

import { PrismaService } from '../prisma/prisma.service';
import { LeaderboardQueryDto } from './dto/leaderboard-query.dto';
import { ProgressCalendarQueryDto } from './dto/progress-calendar-query.dto';

@Injectable()
export class ProgressService {
  constructor(private readonly prisma: PrismaService) {}

  async getOverview(userId: string) {
    const [user, totalLearnedWords, rememberedWords, difficultWords, favoriteWords, quizAccuracy, todayNewWords] =
      await this.prisma.$transaction([
        this.prisma.user.findUnique({
          where: { id: userId },
          select: {
            id: true,
            dailyGoal: true,
            currentStreak: true,
            totalXp: true,
          },
        }),
        this.prisma.userVocabularyProgress.count({
          where: { userId },
        }),
        this.prisma.userVocabularyProgress.count({
          where: { userId, status: 'REMEMBERED' },
        }),
        this.prisma.userVocabularyProgress.count({
          where: { userId, status: 'DIFFICULT' },
        }),
        this.prisma.favoriteWord.count({
          where: { userId },
        }),
        this.prisma.quizAttempt.aggregate({
          where: { userId },
          _sum: {
            score: true,
            total: true,
          },
        }),
        this.prisma.studyLog.aggregate({
          where: {
            userId,
            date: {
              gte: this.startOfDay(new Date()),
              lt: this.addDays(this.startOfDay(new Date()), 1),
            },
          },
          _sum: {
            newWordsLearned: true,
          },
        }),
      ]);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const totalScore = quizAccuracy._sum.score ?? 0;
    const totalQuizQuestions = quizAccuracy._sum.total ?? 0;
    const todayLearnedWords = todayNewWords._sum.newWordsLearned ?? 0;

    return {
      totalLearnedWords,
      rememberedWords,
      difficultWords,
      favoriteWords,
      currentStreak: user.currentStreak,
      totalXp: user.totalXp,
      quizAccuracy: totalQuizQuestions > 0 ? totalScore / totalQuizQuestions : 0,
      todayGoalProgress:
        user.dailyGoal > 0 ? (todayLearnedWords / user.dailyGoal) * 100 : 0,
    };
  }

  async getCalendar(userId: string, query: ProgressCalendarQueryDto) {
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

  async getTopics(userId: string) {
    const topics = await this.prisma.topic.findMany({
      where: {
        isActive: true,
      },
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
      select: {
        id: true,
        name: true,
        vocabularies: {
          where: {
            isActive: true,
          },
          select: {
            id: true,
            progresses: {
              where: {
                userId,
              },
              select: {
                id: true,
              },
              take: 1,
            },
          },
        },
      },
    });

    return topics.map((topic) => {
      const totalWords = topic.vocabularies.length;
      const learnedWords = topic.vocabularies.filter(
        (vocabulary) => vocabulary.progresses.length > 0,
      ).length;

      return {
        topicId: topic.id,
        topicName: topic.name,
        totalWords,
        learnedWords,
        percent: totalWords > 0 ? (learnedWords / totalWords) * 100 : 0,
      };
    });
  }

  async getAchievements(userId: string) {
    await this.unlockEligibleAchievements(userId);

    const achievements = await this.prisma.achievement.findMany({
      where: {
        isActive: true,
      },
      orderBy: {
        name: 'asc',
      },
      select: {
        id: true,
        name: true,
        description: true,
        iconUrl: true,
        conditionType: true,
        conditionValue: true,
        users: {
          where: {
            userId,
          },
          select: {
            earnedAt: true,
          },
          take: 1,
        },
      },
    });

    return {
      achievements: achievements.map((achievement) => ({
        id: achievement.id,
        name: achievement.name,
        description: achievement.description,
        iconUrl: achievement.iconUrl,
        conditionType: achievement.conditionType,
        conditionValue: achievement.conditionValue,
        isEarned: achievement.users.length > 0,
        earnedAt: achievement.users[0]?.earnedAt ?? null,
      })),
    };
  }

  async getLeaderboard(userId: string, query: LeaderboardQueryDto) {
    const limit = query.limit ?? 20;
    const currentUser = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        fullName: true,
        avatarUrl: true,
        level: true,
        currentStreak: true,
        totalXp: true,
        createdAt: true,
        role: true,
        isActive: true,
      },
    });

    if (!currentUser || !currentUser.isActive) {
      throw new NotFoundException('User not found');
    }

    const leaderboardUsers = await this.prisma.user.findMany({
      where: {
        isActive: true,
        role: Role.STUDENT,
      },
      orderBy: [
        { totalXp: 'desc' },
        { currentStreak: 'desc' },
        { createdAt: 'asc' },
      ],
      take: limit,
      select: {
        id: true,
        fullName: true,
        avatarUrl: true,
        level: true,
        currentStreak: true,
        totalXp: true,
      },
    });

    const leaderboard = leaderboardUsers.map((entry, index) => ({
      rank: index + 1,
      isCurrentUser: entry.id === userId,
      ...entry,
    }));

    const currentUserInLeaderboard = leaderboard.find((entry) => entry.id === userId) ?? null;
    const currentUserRank =
      currentUser.role === Role.STUDENT
        ? currentUserInLeaderboard ??
          {
            rank:
              (await this.prisma.user.count({
                where: {
                  isActive: true,
                  role: Role.STUDENT,
                  OR: [
                    {
                      totalXp: {
                        gt: currentUser.totalXp,
                      },
                    },
                    {
                      totalXp: currentUser.totalXp,
                      currentStreak: {
                        gt: currentUser.currentStreak,
                      },
                    },
                    {
                      totalXp: currentUser.totalXp,
                      currentStreak: currentUser.currentStreak,
                      createdAt: {
                        lt: currentUser.createdAt,
                      },
                    },
                  ],
                },
              })) + 1,
            id: currentUser.id,
            fullName: currentUser.fullName,
            avatarUrl: currentUser.avatarUrl,
            level: currentUser.level,
            currentStreak: currentUser.currentStreak,
            totalXp: currentUser.totalXp,
            isCurrentUser: true,
          }
        : null;

    return {
      leaderboard,
      currentUser: currentUserRank,
    };
  }

  private async unlockEligibleAchievements(userId: string) {
    const [user, totalLearnedWords, totalQuizAttempts, totalFavoriteWords, existingAchievements, achievements] =
      await this.prisma.$transaction([
        this.prisma.user.findUnique({
          where: { id: userId },
          select: {
            id: true,
            currentStreak: true,
            totalXp: true,
          },
        }),
        this.prisma.userVocabularyProgress.count({
          where: { userId },
        }),
        this.prisma.quizAttempt.count({
          where: { userId },
        }),
        this.prisma.favoriteWord.count({
          where: { userId },
        }),
        this.prisma.userAchievement.findMany({
          where: { userId },
          select: {
            achievementId: true,
          },
        }),
        this.prisma.achievement.findMany({
          where: {
            isActive: true,
          },
          select: {
            id: true,
            conditionType: true,
            conditionValue: true,
          },
        }),
      ]);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const earnedIds = new Set(existingAchievements.map((entry) => entry.achievementId));
    const eligibleIds = achievements
      .filter((achievement) => !earnedIds.has(achievement.id))
      .filter((achievement) =>
        this.isAchievementEligible(achievement.conditionType, achievement.conditionValue, {
          totalLearnedWords,
          currentStreak: user.currentStreak,
          totalXp: user.totalXp,
          totalQuizAttempts,
          totalFavoriteWords,
        }),
      )
      .map((achievement) => achievement.id);

    if (eligibleIds.length === 0) {
      return;
    }

    await this.prisma.userAchievement.createMany({
      data: eligibleIds.map((achievementId) => ({
        userId,
        achievementId,
      })),
      skipDuplicates: true,
    });
  }

  private isAchievementEligible(
    conditionType: string,
    conditionValue: number,
    context: {
      totalLearnedWords: number;
      currentStreak: number;
      totalXp: number;
      totalQuizAttempts: number;
      totalFavoriteWords: number;
    },
  ): boolean {
    switch (conditionType) {
      case 'LEARN_WORDS':
        return context.totalLearnedWords >= conditionValue;
      case 'STREAK':
      case 'STREAK_DAYS':
        return context.currentStreak >= conditionValue;
      case 'XP':
        return context.totalXp >= conditionValue;
      case 'QUIZZES_DONE':
        return context.totalQuizAttempts >= conditionValue;
      case 'FAVORITES_COUNT':
        return context.totalFavoriteWords >= conditionValue;
      default:
        return false;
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
