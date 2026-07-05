import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, Topic } from '@prisma/client';

import { PaginationQueryDto } from '../common/dto/pagination-query.dto';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTopicDto } from './dto/create-topic.dto';
import { UpdateTopicDto } from './dto/update-topic.dto';

type PaginationMeta = {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
};

const vocabularySummarySelect = {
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
} satisfies Prisma.VocabularySelect;

@Injectable()
export class TopicsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAllPublic(): Promise<Topic[]> {
    return this.prisma.topic.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    });
  }

  async findOnePublic(id: string): Promise<Topic> {
    return this.findActiveTopicOrThrow(id);
  }

  async findPublicVocabularies(id: string, query: PaginationQueryDto) {
    const topic = await this.findActiveTopicOrThrow(id);
    const { page, limit, skip } = this.resolvePagination(query);

    const where: Prisma.VocabularyWhereInput = {
      topicId: id,
      isActive: true,
    };

    const [totalItems, items] = await this.prisma.$transaction([
      this.prisma.vocabulary.count({ where }),
      this.prisma.vocabulary.findMany({
        where,
        orderBy: [{ word: 'asc' }, { createdAt: 'asc' }],
        skip,
        take: limit,
        select: vocabularySummarySelect,
      }),
    ]);

    return {
      topic,
      items,
      pagination: this.buildPaginationMeta(page, limit, totalItems),
    };
  }

  async create(createTopicDto: CreateTopicDto): Promise<Topic> {
    return this.prisma.topic.create({
      data: {
        name: createTopicDto.name.trim(),
        description: this.normalizeOptionalString(createTopicDto.description),
        iconUrl: this.normalizeOptionalString(createTopicDto.iconUrl),
        color: this.normalizeOptionalString(createTopicDto.color),
        level: this.normalizeOptionalString(createTopicDto.level),
        sortOrder: createTopicDto.sortOrder ?? 0,
        isActive: createTopicDto.isActive ?? true,
      },
    });
  }

  async update(id: string, updateTopicDto: UpdateTopicDto): Promise<Topic> {
    const existingTopic = await this.findTopicOrThrow(id);
    const data: Prisma.TopicUpdateInput = {};

    if (typeof updateTopicDto.name !== 'undefined') {
      data.name = updateTopicDto.name.trim();
    }

    if (typeof updateTopicDto.description !== 'undefined') {
      data.description = this.normalizeOptionalString(updateTopicDto.description);
    }

    if (typeof updateTopicDto.iconUrl !== 'undefined') {
      data.iconUrl = this.normalizeOptionalString(updateTopicDto.iconUrl);
    }

    if (typeof updateTopicDto.color !== 'undefined') {
      data.color = this.normalizeOptionalString(updateTopicDto.color);
    }

    if (typeof updateTopicDto.level !== 'undefined') {
      data.level = this.normalizeOptionalString(updateTopicDto.level);
    }

    if (typeof updateTopicDto.sortOrder !== 'undefined') {
      data.sortOrder = updateTopicDto.sortOrder;
    }

    if (typeof updateTopicDto.isActive !== 'undefined') {
      data.isActive = updateTopicDto.isActive;
    }

    if (Object.keys(data).length === 0) {
      return existingTopic;
    }

    return this.prisma.topic.update({
      where: { id },
      data,
    });
  }

  async softDelete(id: string): Promise<Topic> {
    await this.findTopicOrThrow(id);

    return this.prisma.topic.update({
      where: { id },
      data: { isActive: false },
    });
  }

  async ensureActiveTopicExists(id: string): Promise<void> {
    await this.findActiveTopicOrThrow(id);
  }

  private async findTopicOrThrow(id: string): Promise<Topic> {
    const topic = await this.prisma.topic.findUnique({
      where: { id },
    });

    if (!topic) {
      throw new NotFoundException('Topic not found');
    }

    return topic;
  }

  private async findActiveTopicOrThrow(id: string): Promise<Topic> {
    const topic = await this.prisma.topic.findFirst({
      where: {
        id,
        isActive: true,
      },
    });

    if (!topic) {
      throw new NotFoundException('Topic not found');
    }

    return topic;
  }

  private resolvePagination(query: PaginationQueryDto) {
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

  private normalizeOptionalString(value: string | undefined): string | null | undefined {
    if (typeof value === 'undefined') {
      return undefined;
    }

    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : null;
  }
}
