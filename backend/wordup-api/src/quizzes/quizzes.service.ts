import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, Quiz } from '@prisma/client';

import { PrismaService } from '../prisma/prisma.service';
import { TopicsService } from '../topics/topics.service';
import { AdminQuizQuestionDto } from './dto/admin-quiz-question.dto';
import { CreateQuizDto } from './dto/create-quiz.dto';
import { QuizQueryDto } from './dto/quiz-query.dto';
import { SubmitQuizDto } from './dto/submit-quiz.dto';
import { UpdateQuizDto } from './dto/update-quiz.dto';

type PaginationMeta = {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
};

const quizTopicSelect = {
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

const quizQuestionAdminSelect = {
  id: true,
  questionText: true,
  questionType: true,
  optionA: true,
  optionB: true,
  optionC: true,
  optionD: true,
  correctAnswer: true,
  explanation: true,
  createdAt: true,
} satisfies Prisma.QuizQuestionSelect;

const quizAdminDetailInclude = {
  topic: {
    select: quizTopicSelect,
  },
  questions: {
    orderBy: {
      createdAt: 'asc',
    },
    select: quizQuestionAdminSelect,
  },
} satisfies Prisma.QuizInclude;

@Injectable()
export class QuizzesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly topicsService: TopicsService,
  ) {}

  async findAll(query: QuizQueryDto) {
    const { page, limit, skip } = this.resolvePagination(query);
    const where = this.buildQuizWhere(query);

    const [totalItems, items] = await this.prisma.$transaction([
      this.prisma.quiz.count({ where }),
      this.prisma.quiz.findMany({
        where,
        orderBy: [{ createdAt: 'desc' }, { title: 'asc' }],
        skip,
        take: limit,
        select: {
          id: true,
          title: true,
          description: true,
          topicId: true,
          level: true,
          isActive: true,
          createdAt: true,
          updatedAt: true,
          topic: {
            select: quizTopicSelect,
          },
          _count: {
            select: {
              questions: true,
            },
          },
        },
      }),
    ]);

    return {
      items: items.map((quiz) => ({
        ...quiz,
        questionCount: quiz._count.questions,
      })),
      pagination: this.buildPaginationMeta(page, limit, totalItems),
    };
  }

  async findOne(id: string) {
    const quiz = await this.prisma.quiz.findFirst({
      where: this.buildQuizWhere({ id }),
      select: {
        id: true,
        title: true,
        description: true,
        topicId: true,
        level: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
        topic: {
          select: quizTopicSelect,
        },
        questions: {
          orderBy: {
            createdAt: 'asc',
          },
          select: {
            id: true,
            questionText: true,
            questionType: true,
            optionA: true,
            optionB: true,
            optionC: true,
            optionD: true,
            createdAt: true,
          },
        },
      },
    });

    if (!quiz) {
      throw new NotFoundException('Quiz not found');
    }

    return quiz;
  }

  async submit(userId: string, quizId: string, submitQuizDto: SubmitQuizDto) {
    const quiz = await this.prisma.quiz.findFirst({
      where: this.buildQuizWhere({ id: quizId }),
      include: {
        questions: {
          orderBy: {
            createdAt: 'asc',
          },
        },
      },
    });

    if (!quiz) {
      throw new NotFoundException('Quiz not found');
    }

    const answerByQuestionId = new Map(
      submitQuizDto.answers.map((answer) => [answer.questionId, answer.selectedAnswer]),
    );
    const total = quiz.questions.length;
    let score = 0;
    const wrongAnswers: Array<{
      questionId: string;
      questionText: string;
      selectedAnswer: string | null;
      correctAnswer: string;
      explanation: string | null;
    }> = [];

    for (const question of quiz.questions) {
      const selectedAnswer = answerByQuestionId.get(question.id) ?? null;
      if (selectedAnswer === question.correctAnswer) {
        score += 1;
        continue;
      }

      wrongAnswers.push({
        questionId: question.id,
        questionText: question.questionText,
        selectedAnswer,
        correctAnswer: question.correctAnswer,
        explanation: question.explanation ?? null,
      });
    }

    const xpEarned = score * 2 + (total > 0 && score === total ? 5 : 0);
    const today = this.startOfDay(new Date());

    await this.prisma.$transaction(async (tx) => {
      await tx.quizAttempt.create({
        data: {
          userId,
          quizId: quiz.id,
          score,
          total,
          durationSeconds: submitQuizDto.durationSeconds,
        },
      });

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
      correctAnswers: score,
      wrongAnswers,
    };
  }

  async create(createQuizDto: CreateQuizDto) {
    if (createQuizDto.topicId) {
      await this.topicsService.ensureActiveTopicExists(createQuizDto.topicId);
    }

    return this.prisma.quiz.create({
      data: {
        title: createQuizDto.title.trim(),
        description: this.normalizeOptionalString(createQuizDto.description),
        level: this.normalizeOptionalString(createQuizDto.level),
        isActive: createQuizDto.isActive ?? true,
        ...(createQuizDto.topicId
          ? {
              topic: {
                connect: { id: createQuizDto.topicId },
              },
            }
          : {}),
        questions: {
          create: this.mapQuizQuestions(createQuizDto.questions),
        },
      },
      include: quizAdminDetailInclude,
    });
  }

  async update(id: string, updateQuizDto: UpdateQuizDto) {
    await this.findQuizOrThrow(id);

    if (typeof updateQuizDto.topicId !== 'undefined' && updateQuizDto.topicId !== null) {
      await this.topicsService.ensureActiveTopicExists(updateQuizDto.topicId);
    }

    const data: Prisma.QuizUpdateInput = {};

    if (typeof updateQuizDto.title !== 'undefined') {
      data.title = updateQuizDto.title.trim();
    }

    if (typeof updateQuizDto.description !== 'undefined') {
      data.description = this.normalizeOptionalString(updateQuizDto.description);
    }

    if (typeof updateQuizDto.level !== 'undefined') {
      data.level = this.normalizeOptionalString(updateQuizDto.level);
    }

    if (typeof updateQuizDto.isActive !== 'undefined') {
      data.isActive = updateQuizDto.isActive;
    }

    if (typeof updateQuizDto.topicId !== 'undefined') {
      data.topic = updateQuizDto.topicId
        ? {
            connect: { id: updateQuizDto.topicId },
          }
        : {
            disconnect: true,
          };
    }

    if (Object.keys(data).length === 0 && typeof updateQuizDto.questions === 'undefined') {
      return this.getQuizDetailOrThrow(id);
    }

    return this.prisma.quiz.update({
      where: { id },
      data: {
        ...data,
        ...(typeof updateQuizDto.questions !== 'undefined'
          ? {
              questions: {
                deleteMany: {},
                create: this.mapQuizQuestions(updateQuizDto.questions),
              },
            }
          : {}),
      },
      include: quizAdminDetailInclude,
    });
  }

  async softDelete(id: string) {
    await this.findQuizOrThrow(id);

    return this.prisma.quiz.update({
      where: { id },
      data: { isActive: false },
      include: quizAdminDetailInclude,
    });
  }

  private buildQuizWhere(
    query: Partial<Pick<QuizQueryDto, 'topicId' | 'level'> & { id: string }>,
  ): Prisma.QuizWhereInput {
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

  private async findQuizOrThrow(id: string): Promise<Quiz> {
    const quiz = await this.prisma.quiz.findUnique({
      where: { id },
    });

    if (!quiz) {
      throw new NotFoundException('Quiz not found');
    }

    return quiz;
  }

  private async getQuizDetailOrThrow(id: string) {
    const quiz = await this.prisma.quiz.findUnique({
      where: { id },
      include: quizAdminDetailInclude,
    });

    if (!quiz) {
      throw new NotFoundException('Quiz not found');
    }

    return quiz;
  }

  private resolvePagination(query: QuizQueryDto) {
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
          quizzesDone: {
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
        quizzesDone: 1,
        gamesPlayed: 0,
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

  private mapQuizQuestions(
    questions: AdminQuizQuestionDto[],
  ): Prisma.QuizQuestionCreateWithoutQuizInput[] {
    return questions.map((question) => ({
      questionText: question.questionText.trim(),
      questionType: question.questionType,
      optionA: question.optionA.trim(),
      optionB: question.optionB.trim(),
      optionC: question.optionC.trim(),
      optionD: question.optionD.trim(),
      correctAnswer: question.correctAnswer.trim().toUpperCase(),
      explanation: this.normalizeOptionalString(question.explanation) ?? undefined,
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
