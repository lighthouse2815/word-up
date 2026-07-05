import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, type User } from '@prisma/client';
import bcrypt from 'bcrypt';

import type { AuthenticatedUser } from '../common/decorators/current-user.decorator';
import { PrismaService } from '../prisma/prisma.service';
import { AdminUserQueryDto } from './dto/admin-user-query.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';

type PaginationMeta = {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
};

const adminUserSelect = {
  id: true,
  fullName: true,
  email: true,
  avatarUrl: true,
  role: true,
  level: true,
  dailyGoal: true,
  currentStreak: true,
  totalXp: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.UserSelect;

type AdminUserSummary = Prisma.UserGetPayload<{
  select: typeof adminUserSelect;
}>;

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async getCurrentUser(userId: string): Promise<AuthenticatedUser> {
    const user = await this.findUserOrThrow(userId);
    return this.toSafeUser(user);
  }

  async updateProfile(
    userId: string,
    updateProfileDto: UpdateProfileDto,
  ): Promise<AuthenticatedUser> {
    const existingUser = await this.findUserOrThrow(userId);
    const data: Partial<
      Pick<User, 'fullName' | 'avatarUrl' | 'level' | 'dailyGoal'>
    > = {};

    if (typeof updateProfileDto.fullName !== 'undefined') {
      data.fullName = updateProfileDto.fullName.trim();
    }

    if (typeof updateProfileDto.avatarUrl !== 'undefined') {
      data.avatarUrl = updateProfileDto.avatarUrl.trim();
    }

    if (typeof updateProfileDto.level !== 'undefined') {
      data.level = updateProfileDto.level.trim();
    }

    if (typeof updateProfileDto.dailyGoal !== 'undefined') {
      data.dailyGoal = updateProfileDto.dailyGoal;
    }

    if (Object.keys(data).length === 0) {
      return this.toSafeUser(existingUser);
    }

    const updatedUser = await this.prisma.user.update({
      where: { id: userId },
      data,
    });

    return this.toSafeUser(updatedUser);
  }

  async changePassword(
    userId: string,
    changePasswordDto: ChangePasswordDto,
  ): Promise<void> {
    const user = await this.findUserOrThrow(userId);
    const isOldPasswordValid = await bcrypt.compare(
      changePasswordDto.oldPassword,
      user.passwordHash,
    );

    if (!isOldPasswordValid) {
      throw new BadRequestException('Old password is incorrect');
    }

    const passwordHash = await bcrypt.hash(changePasswordDto.newPassword, 10);
    await this.prisma.user.update({
      where: { id: userId },
      data: { passwordHash },
    });
  }

  async findAllForAdmin(query: AdminUserQueryDto) {
    const { page, limit, skip } = this.resolvePagination(query);
    const keyword = query.keyword?.trim();
    const where: Prisma.UserWhereInput = {
      ...(query.role ? { role: query.role } : {}),
      ...(keyword
        ? {
            OR: [
              {
                fullName: {
                  contains: keyword,
                  mode: 'insensitive',
                },
              },
              {
                email: {
                  contains: keyword,
                  mode: 'insensitive',
                },
              },
            ],
          }
        : {}),
    };

    const [totalItems, items] = await this.prisma.$transaction([
      this.prisma.user.count({ where }),
      this.prisma.user.findMany({
        where,
        orderBy: [{ createdAt: 'desc' }, { fullName: 'asc' }],
        skip,
        take: limit,
        select: adminUserSelect,
      }),
    ]);

    return {
      items,
      pagination: this.buildPaginationMeta(page, limit, totalItems),
    };
  }

  async updateStatusForAdmin(
    userId: string,
    isActive: boolean,
    currentUserId: string,
  ): Promise<AdminUserSummary> {
    const existingUser = await this.findUserByIdOrThrow(userId);

    if (!isActive && existingUser.id === currentUserId) {
      throw new BadRequestException('You cannot deactivate your own account');
    }

    if (existingUser.isActive === isActive) {
      return this.toAdminUserSummary(existingUser);
    }

    return this.prisma.user.update({
      where: { id: userId },
      data: { isActive },
      select: adminUserSelect,
    });
  }

  private async findUserOrThrow(userId: string): Promise<User> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user || !user.isActive) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  private async findUserByIdOrThrow(userId: string): Promise<User> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  private toSafeUser(user: User): AuthenticatedUser {
    const { passwordHash: _passwordHash, ...safeUser } = user;
    return safeUser;
  }

  private toAdminUserSummary(user: User): AdminUserSummary {
    return {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      avatarUrl: user.avatarUrl,
      role: user.role,
      level: user.level,
      dailyGoal: user.dailyGoal,
      currentStreak: user.currentStreak,
      totalXp: user.totalXp,
      isActive: user.isActive,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }

  private resolvePagination(query: AdminUserQueryDto) {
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
}
