import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, Vocabulary } from '@prisma/client';

import { PrismaService } from '../prisma/prisma.service';
import { TopicsService } from '../topics/topics.service';
import { CreateVocabularyDto } from './dto/create-vocabulary.dto';
import { UpdateVocabularyDto } from './dto/update-vocabulary.dto';
import { VocabularyExampleDto } from './dto/vocabulary-example.dto';
import { VocabularyQueryDto } from './dto/vocabulary-query.dto';

type PaginationMeta = {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
};

const topicSummarySelect = {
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

const vocabularyListSelect = {
  id: true,
  word: true,
  phonetic: true,
  partOfSpeech: true,
  vietnameseMeaning: true,
  englishDefinition: true,
  audioUrl: true,
  imageUrl: true,
  level: true,
  difficulty: true,
  topicId: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
  topic: {
    select: topicSummarySelect,
  },
} satisfies Prisma.VocabularySelect;

const vocabularyDetailInclude = {
  topic: {
    select: topicSummarySelect,
  },
  examples: {
    select: exampleSelect,
    orderBy: {
      createdAt: 'asc',
    },
  },
} satisfies Prisma.VocabularyInclude;

@Injectable()
export class VocabulariesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly topicsService: TopicsService,
  ) {}

  async findAllPublic(query: VocabularyQueryDto) {
    const { page, limit, skip } = this.resolvePagination(query);
    const keyword = query.keyword?.trim();
    const level = query.level?.trim();

    const where: Prisma.VocabularyWhereInput = {
      isActive: true,
      topic: {
        is: {
          isActive: true,
        },
      },
      ...(query.topicId ? { topicId: query.topicId } : {}),
      ...(level ? { level } : {}),
      ...(keyword
        ? {
            OR: [
              {
                word: {
                  contains: keyword,
                  mode: 'insensitive',
                },
              },
              {
                vietnameseMeaning: {
                  contains: keyword,
                  mode: 'insensitive',
                },
              },
              {
                englishDefinition: {
                  contains: keyword,
                  mode: 'insensitive',
                },
              },
            ],
          }
        : {}),
    };

    const [totalItems, items] = await this.prisma.$transaction([
      this.prisma.vocabulary.count({ where }),
      this.prisma.vocabulary.findMany({
        where,
        orderBy: [{ word: 'asc' }, { createdAt: 'asc' }],
        skip,
        take: limit,
        select: vocabularyListSelect,
      }),
    ]);

    return {
      items,
      pagination: this.buildPaginationMeta(page, limit, totalItems),
    };
  }

  async findOnePublic(id: string) {
    const vocabulary = await this.prisma.vocabulary.findFirst({
      where: {
        id,
        isActive: true,
        topic: {
          is: {
            isActive: true,
          },
        },
      },
      include: vocabularyDetailInclude,
    });

    if (!vocabulary) {
      throw new NotFoundException('Vocabulary not found');
    }

    return vocabulary;
  }

  async create(createVocabularyDto: CreateVocabularyDto) {
    await this.topicsService.ensureActiveTopicExists(createVocabularyDto.topicId);

    return this.prisma.vocabulary.create({
      data: {
        word: createVocabularyDto.word.trim(),
        phonetic: this.normalizeOptionalString(createVocabularyDto.phonetic),
        partOfSpeech: this.normalizeOptionalString(createVocabularyDto.partOfSpeech),
        vietnameseMeaning: createVocabularyDto.vietnameseMeaning.trim(),
        englishDefinition: this.normalizeOptionalString(
          createVocabularyDto.englishDefinition,
        ),
        audioUrl: this.normalizeOptionalString(createVocabularyDto.audioUrl),
        imageUrl: this.normalizeOptionalString(createVocabularyDto.imageUrl),
        level: this.normalizeOptionalString(createVocabularyDto.level),
        difficulty: createVocabularyDto.difficulty ?? 1,
        isActive: createVocabularyDto.isActive ?? true,
        topic: {
          connect: { id: createVocabularyDto.topicId },
        },
        ...(typeof createVocabularyDto.examples !== 'undefined'
          ? {
              examples: {
                create: this.mapExamples(createVocabularyDto.examples),
              },
            }
          : {}),
      },
      include: vocabularyDetailInclude,
    });
  }

  async update(id: string, updateVocabularyDto: UpdateVocabularyDto) {
    await this.findVocabularyOrThrow(id);

    if (typeof updateVocabularyDto.topicId !== 'undefined') {
      await this.topicsService.ensureActiveTopicExists(updateVocabularyDto.topicId);
    }

    const data: Prisma.VocabularyUpdateInput = {};

    if (typeof updateVocabularyDto.word !== 'undefined') {
      data.word = updateVocabularyDto.word.trim();
    }

    if (typeof updateVocabularyDto.phonetic !== 'undefined') {
      data.phonetic = this.normalizeOptionalString(updateVocabularyDto.phonetic);
    }

    if (typeof updateVocabularyDto.partOfSpeech !== 'undefined') {
      data.partOfSpeech = this.normalizeOptionalString(updateVocabularyDto.partOfSpeech);
    }

    if (typeof updateVocabularyDto.vietnameseMeaning !== 'undefined') {
      data.vietnameseMeaning = updateVocabularyDto.vietnameseMeaning.trim();
    }

    if (typeof updateVocabularyDto.englishDefinition !== 'undefined') {
      data.englishDefinition = this.normalizeOptionalString(
        updateVocabularyDto.englishDefinition,
      );
    }

    if (typeof updateVocabularyDto.audioUrl !== 'undefined') {
      data.audioUrl = this.normalizeOptionalString(updateVocabularyDto.audioUrl);
    }

    if (typeof updateVocabularyDto.imageUrl !== 'undefined') {
      data.imageUrl = this.normalizeOptionalString(updateVocabularyDto.imageUrl);
    }

    if (typeof updateVocabularyDto.level !== 'undefined') {
      data.level = this.normalizeOptionalString(updateVocabularyDto.level);
    }

    if (typeof updateVocabularyDto.difficulty !== 'undefined') {
      data.difficulty = updateVocabularyDto.difficulty;
    }

    if (typeof updateVocabularyDto.topicId !== 'undefined') {
      data.topic = {
        connect: { id: updateVocabularyDto.topicId },
      };
    }

    if (typeof updateVocabularyDto.isActive !== 'undefined') {
      data.isActive = updateVocabularyDto.isActive;
    }

    if (
      Object.keys(data).length === 0 &&
      typeof updateVocabularyDto.examples === 'undefined'
    ) {
      return this.getVocabularyDetailOrThrow(id);
    }

    return this.prisma.vocabulary.update({
      where: { id },
      data: {
        ...data,
        ...(typeof updateVocabularyDto.examples !== 'undefined'
          ? {
              examples: {
                deleteMany: {},
                create: this.mapExamples(updateVocabularyDto.examples),
              },
            }
          : {}),
      },
      include: vocabularyDetailInclude,
    });
  }

  async softDelete(id: string) {
    await this.findVocabularyOrThrow(id);

    return this.prisma.vocabulary.update({
      where: { id },
      data: { isActive: false },
      include: vocabularyDetailInclude,
    });
  }

  private async findVocabularyOrThrow(id: string): Promise<Vocabulary> {
    const vocabulary = await this.prisma.vocabulary.findUnique({
      where: { id },
    });

    if (!vocabulary) {
      throw new NotFoundException('Vocabulary not found');
    }

    return vocabulary;
  }

  private async getVocabularyDetailOrThrow(id: string) {
    const vocabulary = await this.prisma.vocabulary.findUnique({
      where: { id },
      include: vocabularyDetailInclude,
    });

    if (!vocabulary) {
      throw new NotFoundException('Vocabulary not found');
    }

    return vocabulary;
  }

  private resolvePagination(query: VocabularyQueryDto) {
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

  private mapExamples(
    examples: VocabularyExampleDto[],
  ): Prisma.VocabularyExampleCreateWithoutVocabularyInput[] {
    return examples.map((example) => ({
      exampleEnglish: example.exampleEnglish.trim(),
      exampleVietnamese: example.exampleVietnamese.trim(),
      audioUrl: this.normalizeOptionalString(example.audioUrl) ?? undefined,
    }));
  }

  private normalizeOptionalString(value: string | undefined): string | null | undefined {
    if (typeof value === 'undefined') {
      return undefined;
    }

    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : null;
  }
}
