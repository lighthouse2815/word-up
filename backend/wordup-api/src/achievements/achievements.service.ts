import { Injectable, NotFoundException } from '@nestjs/common';
import { Achievement, Prisma } from '@prisma/client';

import { PrismaService } from '../prisma/prisma.service';
import { CreateAchievementDto } from './dto/create-achievement.dto';
import { UpdateAchievementDto } from './dto/update-achievement.dto';

const achievementSelect = {
  id: true,
  name: true,
  description: true,
  iconUrl: true,
  conditionType: true,
  conditionValue: true,
  isActive: true,
} satisfies Prisma.AchievementSelect;

@Injectable()
export class AchievementsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    return this.prisma.achievement.findMany({
      orderBy: [
        { conditionType: 'asc' },
        { conditionValue: 'asc' },
        { name: 'asc' },
      ],
      select: achievementSelect,
    });
  }

  async create(createAchievementDto: CreateAchievementDto) {
    return this.prisma.achievement.create({
      data: {
        name: createAchievementDto.name.trim(),
        description: this.normalizeOptionalString(createAchievementDto.description),
        iconUrl: this.normalizeOptionalString(createAchievementDto.iconUrl),
        conditionType: createAchievementDto.conditionType.trim(),
        conditionValue: createAchievementDto.conditionValue,
        isActive: createAchievementDto.isActive ?? true,
      },
      select: achievementSelect,
    });
  }

  async update(id: string, updateAchievementDto: UpdateAchievementDto) {
    await this.findAchievementOrThrow(id);

    const data: Prisma.AchievementUpdateInput = {};

    if (typeof updateAchievementDto.name !== 'undefined') {
      data.name = updateAchievementDto.name.trim();
    }

    if (typeof updateAchievementDto.description !== 'undefined') {
      data.description = this.normalizeOptionalString(updateAchievementDto.description);
    }

    if (typeof updateAchievementDto.iconUrl !== 'undefined') {
      data.iconUrl = this.normalizeOptionalString(updateAchievementDto.iconUrl);
    }

    if (typeof updateAchievementDto.conditionType !== 'undefined') {
      data.conditionType = updateAchievementDto.conditionType.trim();
    }

    if (typeof updateAchievementDto.conditionValue !== 'undefined') {
      data.conditionValue = updateAchievementDto.conditionValue;
    }

    if (typeof updateAchievementDto.isActive !== 'undefined') {
      data.isActive = updateAchievementDto.isActive;
    }

    if (Object.keys(data).length === 0) {
      return this.getAchievementDetailOrThrow(id);
    }

    return this.prisma.achievement.update({
      where: { id },
      data,
      select: achievementSelect,
    });
  }

  async softDelete(id: string) {
    await this.findAchievementOrThrow(id);

    return this.prisma.achievement.update({
      where: { id },
      data: { isActive: false },
      select: achievementSelect,
    });
  }

  private async findAchievementOrThrow(id: string): Promise<Achievement> {
    const achievement = await this.prisma.achievement.findUnique({
      where: { id },
    });

    if (!achievement) {
      throw new NotFoundException('Achievement not found');
    }

    return achievement;
  }

  private async getAchievementDetailOrThrow(id: string) {
    const achievement = await this.prisma.achievement.findUnique({
      where: { id },
      select: achievementSelect,
    });

    if (!achievement) {
      throw new NotFoundException('Achievement not found');
    }

    return achievement;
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
