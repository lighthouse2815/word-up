import { Injectable, NotFoundException } from '@nestjs/common';
import { MatchingGame, Prisma } from '@prisma/client';

import { PrismaService } from '../prisma/prisma.service';
import { TopicsService } from '../topics/topics.service';
import { CreateMatchingGameDto } from './dto/create-matching-game.dto';
import { MatchingGameQueryDto } from './dto/matching-game-query.dto';
import { MatchingGameItemDto } from './dto/matching-game-item.dto';
import { SubmitMatchingGameDto } from './dto/submit-matching-game.dto';
import { UpdateMatchingGameDto } from './dto/update-matching-game.dto';

type PaginationMeta = {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
};

const matchingGameTopicSelect = {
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

const matchingGameItemSelect = {
  id: true,
  word: true,
  meaning: true,
} satisfies Prisma.MatchingGameItemSelect;

const matchingGameAdminDetailInclude = {
  topic: {
    select: matchingGameTopicSelect,
  },
  items: {
    orderBy: {
      word: 'asc',
    },
    select: matchingGameItemSelect,
  },
} satisfies Prisma.MatchingGameInclude;

@Injectable()
export class GamesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly topicsService: TopicsService,
  ) {}

  async findAll(query: MatchingGameQueryDto) {
    const { page, limit, skip } = this.resolvePagination(query);
    const where = this.buildMatchingGameWhere(query);

    const [totalItems, items] = await this.prisma.$transaction([
      this.prisma.matchingGame.count({ where }),
      this.prisma.matchingGame.findMany({
        where,
        orderBy: [{ createdAt: 'desc' }, { title: 'asc' }],
        skip,
        take: limit,
        select: {
          id: true,
          title: true,
          topicId: true,
          level: true,
          isActive: true,
          createdAt: true,
          topic: {
            select: matchingGameTopicSelect,
          },
          _count: {
            select: {
              items: true,
            },
          },
        },
      }),
    ]);

    return {
      items: items.map((game) => ({
        ...game,
        itemCount: game._count.items,
      })),
      pagination: this.buildPaginationMeta(page, limit, totalItems),
    };
  }

  async findOne(id: string) {
    const game = await this.prisma.matchingGame.findFirst({
      where: this.buildMatchingGameWhere({ id }),
      select: {
        id: true,
        title: true,
        topicId: true,
        level: true,
        isActive: true,
        createdAt: true,
        topic: {
          select: matchingGameTopicSelect,
        },
        items: {
          orderBy: {
            word: 'asc',
          },
          select: {
            id: true,
            word: true,
            meaning: true,
          },
        },
      },
    });

    if (!game) {
      throw new NotFoundException('Matching game not found');
    }

    return game;
  }

  async submit(userId: string, gameId: string, submitMatchingGameDto: SubmitMatchingGameDto) {
    const game = await this.prisma.matchingGame.findFirst({
      where: this.buildMatchingGameWhere({ id: gameId }),
      include: {
        items: {
          orderBy: {
            word: 'asc',
          },
        },
      },
    });

    if (!game) {
      throw new NotFoundException('Matching game not found');
    }

    const submittedMeaningByWord = new Map(
      submitMatchingGameDto.pairs.map((pair) => [pair.word, pair.meaning]),
    );
    const total = game.items.length;
    let score = 0;
    const wrongPairs: Array<{
      word: string;
      selectedMeaning: string | null;
      correctMeaning: string;
    }> = [];

    for (const item of game.items) {
      const selectedMeaning = submittedMeaningByWord.get(item.word) ?? null;
      if (selectedMeaning === item.meaning) {
        score += 1;
        continue;
      }

      wrongPairs.push({
        word: item.word,
        selectedMeaning,
        correctMeaning: item.meaning,
      });
    }

    const xpEarned = score * 2 + (total > 0 && score === total ? 5 : 0);
    const today = this.startOfDay(new Date());

    await this.prisma.$transaction(async (tx) => {
      await this.updateTodayStudyLog(tx, userId, today, xpEarned);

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
    });

    return {
      score,
      total,
      xpEarned,
      correctPairs: score,
      wrongPairs,
    };
  }

  async create(createMatchingGameDto: CreateMatchingGameDto) {
    if (createMatchingGameDto.topicId) {
      await this.topicsService.ensureActiveTopicExists(createMatchingGameDto.topicId);
    }

    return this.prisma.matchingGame.create({
      data: {
        title: createMatchingGameDto.title.trim(),
        level: this.normalizeOptionalString(createMatchingGameDto.level),
        isActive: createMatchingGameDto.isActive ?? true,
        ...(createMatchingGameDto.topicId
          ? {
              topic: {
                connect: { id: createMatchingGameDto.topicId },
              },
            }
          : {}),
        items: {
          create: this.mapItems(createMatchingGameDto.items),
        },
      },
      include: matchingGameAdminDetailInclude,
    });
  }

  async update(id: string, updateMatchingGameDto: UpdateMatchingGameDto) {
    await this.findGameOrThrow(id);

    if (
      typeof updateMatchingGameDto.topicId !== 'undefined' &&
      updateMatchingGameDto.topicId !== null
    ) {
      await this.topicsService.ensureActiveTopicExists(updateMatchingGameDto.topicId);
    }

    const data: Prisma.MatchingGameUpdateInput = {};

    if (typeof updateMatchingGameDto.title !== 'undefined') {
      data.title = updateMatchingGameDto.title.trim();
    }

    if (typeof updateMatchingGameDto.level !== 'undefined') {
      data.level = this.normalizeOptionalString(updateMatchingGameDto.level);
    }

    if (typeof updateMatchingGameDto.isActive !== 'undefined') {
      data.isActive = updateMatchingGameDto.isActive;
    }

    if (typeof updateMatchingGameDto.topicId !== 'undefined') {
      data.topic = updateMatchingGameDto.topicId
        ? {
            connect: { id: updateMatchingGameDto.topicId },
          }
        : {
            disconnect: true,
          };
    }

    if (
      Object.keys(data).length === 0 &&
      typeof updateMatchingGameDto.items === 'undefined'
    ) {
      return this.getGameDetailOrThrow(id);
    }

    return this.prisma.matchingGame.update({
      where: { id },
      data: {
        ...data,
        ...(typeof updateMatchingGameDto.items !== 'undefined'
          ? {
              items: {
                deleteMany: {},
                create: this.mapItems(updateMatchingGameDto.items),
              },
            }
          : {}),
      },
      include: matchingGameAdminDetailInclude,
    });
  }

  async softDelete(id: string) {
    await this.findGameOrThrow(id);

    return this.prisma.matchingGame.update({
      where: { id },
      data: { isActive: false },
      include: matchingGameAdminDetailInclude,
    });
  }

  private buildMatchingGameWhere(
    query: Partial<Pick<MatchingGameQueryDto, 'topicId' | 'level'> & { id: string }>,
  ): Prisma.MatchingGameWhereInput {
    if (query.topicId) {
      return {
        id: query.id,
        isActive: true,
        topicId: query.topicId,
        ...(query.level ? { level: query.level.trim() } : {}),
        topic: {
          is: {
            isActive: true,
          },
        },
      };
    }

    return {
      id: query.id,
      isActive: true,
      ...(query.level ? { level: query.level.trim() } : {}),
      OR: [
        {
          topicId: null,
        },
        {
          topic: {
            is: {
              isActive: true,
            },
          },
        },
      ],
    };
  }

  private async findGameOrThrow(id: string): Promise<MatchingGame> {
    const game = await this.prisma.matchingGame.findUnique({
      where: { id },
    });

    if (!game) {
      throw new NotFoundException('Matching game not found');
    }

    return game;
  }

  private async getGameDetailOrThrow(id: string) {
    const game = await this.prisma.matchingGame.findUnique({
      where: { id },
      include: matchingGameAdminDetailInclude,
    });

    if (!game) {
      throw new NotFoundException('Matching game not found');
    }

    return game;
  }

  private resolvePagination(query: MatchingGameQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;

    return {
      page,
      limit,
      skip: (page - 1) * limit,
    };
  }

  private buildPaginationMeta(
    page: number,
    limit: number,
    totalItems: number,
  ): PaginationMeta {
    const totalPages = totalItems === 0 ? 0 : Math.ceil(totalItems / limit);

    return {
      page,
      limit,
      totalItems,
      totalPages,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1 && totalItems > 0,
    };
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
          gamesPlayed: {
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
        wordsReviewed: 0,
        quizzesDone: 0,
        gamesPlayed: 1,
        xpEarned,
      },
    });
  }

  private startOfDay(date: Date): Date {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
  }

  private addDays(date: Date, amount: number): Date {
    const next = new Date(date);
    next.setDate(next.getDate() + amount);
    return next;
  }

  private mapItems(
    items: MatchingGameItemDto[],
  ): Prisma.MatchingGameItemCreateWithoutGameInput[] {
    return items.map((item) => ({
      word: item.word.trim(),
      meaning: item.meaning.trim(),
    }));
  }

  private normalizeOptionalString(
    value: string | null | undefined,
  ): string | null | undefined {
    if (typeof value === 'undefined') {
      return undefined;
    }

    if (value === null) {
      return null;
    }

    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : null;
  }
}
