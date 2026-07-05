import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';

import { PrismaService } from '../prisma/prisma.service';
import { UpdateFavoriteNoteDto } from './dto/update-favorite-note.dto';

const favoriteTopicSelect = {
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

const favoriteExampleSelect = {
  id: true,
  exampleEnglish: true,
  exampleVietnamese: true,
  audioUrl: true,
  createdAt: true,
} satisfies Prisma.VocabularyExampleSelect;

@Injectable()
export class FavoritesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(userId: string) {
    return this.prisma.favoriteWord.findMany({
      where: {
        userId,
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
      orderBy: {
        createdAt: 'desc',
      },
      include: this.favoriteInclude,
    });
  }

  async create(userId: string, vocabularyId: string) {
    await this.findActiveVocabularyOrThrow(vocabularyId);

    const existingFavorite = await this.prisma.favoriteWord.findUnique({
      where: {
        userId_vocabularyId: {
          userId,
          vocabularyId,
        },
      },
      include: this.favoriteInclude,
    });

    if (existingFavorite) {
      return {
        favorite: existingFavorite,
        created: false,
      };
    }

    const favorite = await this.prisma.favoriteWord.create({
      data: {
        userId,
        vocabularyId,
      },
      include: this.favoriteInclude,
    });

    return {
      favorite,
      created: true,
    };
  }

  async updateNote(
    userId: string,
    vocabularyId: string,
    updateFavoriteNoteDto: UpdateFavoriteNoteDto,
  ) {
    await this.findFavoriteOrThrow(userId, vocabularyId);

    return this.prisma.favoriteWord.update({
      where: {
        userId_vocabularyId: {
          userId,
          vocabularyId,
        },
      },
      data: {
        note: this.normalizeNullableString(updateFavoriteNoteDto.note),
        collectionName: this.normalizeOptionalString(updateFavoriteNoteDto.collectionName),
      },
      include: this.favoriteInclude,
    });
  }

  async remove(userId: string, vocabularyId: string) {
    await this.findFavoriteOrThrow(userId, vocabularyId);

    return this.prisma.favoriteWord.delete({
      where: {
        userId_vocabularyId: {
          userId,
          vocabularyId,
        },
      },
      include: this.favoriteInclude,
    });
  }

  private get favoriteInclude() {
    return {
      vocabulary: {
        include: {
          topic: {
            select: favoriteTopicSelect,
          },
          examples: {
            select: favoriteExampleSelect,
            orderBy: {
              createdAt: 'asc' as const,
            },
          },
        },
      },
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

  private async findFavoriteOrThrow(userId: string, vocabularyId: string) {
    const favorite = await this.prisma.favoriteWord.findUnique({
      where: {
        userId_vocabularyId: {
          userId,
          vocabularyId,
        },
      },
      select: {
        id: true,
      },
    });

    if (!favorite) {
      throw new NotFoundException('Favorite not found');
    }

    return favorite;
  }

  private normalizeOptionalString(value: string | undefined): string | null | undefined {
    if (typeof value === 'undefined') {
      return undefined;
    }

    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : null;
  }

  private normalizeNullableString(value: string): string | null {
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : null;
  }
}
