import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  Prisma,
  Role,
  UserConnectionStatus,
  type User,
} from '@prisma/client';

import { PrismaService } from '../prisma/prisma.service';
import { ChatMessagesQueryDto } from './dto/chat-messages-query.dto';
import { RespondFriendRequestDto } from './dto/respond-friend-request.dto';
import { SearchSocialUsersQueryDto } from './dto/search-social-users-query.dto';
import { SendChatMessageDto } from './dto/send-chat-message.dto';

type SocialRelationshipStatus =
  | 'SELF'
  | 'NONE'
  | 'PENDING_SENT'
  | 'PENDING_RECEIVED'
  | 'FRIENDS';

const socialUserSelect = {
  id: true,
  fullName: true,
  avatarUrl: true,
  level: true,
  currentStreak: true,
  totalXp: true,
  createdAt: true,
} satisfies Prisma.UserSelect;

const connectionSelect = {
  id: true,
  userAId: true,
  userBId: true,
  requestedById: true,
  status: true,
  respondedAt: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.UserConnectionSelect;

const messageUserSelect = {
  id: true,
  fullName: true,
  avatarUrl: true,
  level: true,
  currentStreak: true,
  totalXp: true,
  createdAt: true,
} satisfies Prisma.UserSelect;

type SocialUserSummary = Prisma.UserGetPayload<{
  select: typeof socialUserSelect;
}>;

type UserConnectionSummary = Prisma.UserConnectionGetPayload<{
  select: typeof connectionSelect;
}>;

@Injectable()
export class SocialService {
  constructor(private readonly prisma: PrismaService) {}

  async searchUsers(currentUserId: string, query: SearchSocialUsersQueryDto) {
    await this.findActiveUserOrThrow(currentUserId);

    const keyword = query.keyword?.trim();
    const limit = query.limit ?? 12;
    const users = await this.prisma.user.findMany({
      where: {
        id: {
          not: currentUserId,
        },
        isActive: true,
        role: Role.STUDENT,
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
      },
      orderBy: [
        { totalXp: 'desc' },
        { currentStreak: 'desc' },
        { fullName: 'asc' },
      ],
      take: limit,
      select: socialUserSelect,
    });

    const relationshipMap = await this.getRelationshipMap(
      currentUserId,
      users.map((user) => user.id),
    );

    return users.map((user) => ({
      ...user,
      relationship: this.buildRelationship(
        currentUserId,
        user.id,
        relationshipMap.get(user.id),
      ),
    }));
  }

  async getPublicProfile(currentUserId: string, targetUserId: string) {
    await this.findActiveUserOrThrow(currentUserId);

    const targetUser = await this.findActiveStudentUserOrThrow(targetUserId);
    const connection =
      currentUserId === targetUserId
        ? null
        : await this.findConnectionBetweenUsers(currentUserId, targetUserId);

    const [
      totalLearnedWords,
      rememberedWords,
      favoriteWords,
      achievementCount,
      quizAttempts,
      studyDays,
      recentAchievements,
      topicProgress,
    ] = await this.prisma.$transaction([
      this.prisma.userVocabularyProgress.count({
        where: { userId: targetUserId },
      }),
      this.prisma.userVocabularyProgress.count({
        where: {
          userId: targetUserId,
          status: 'REMEMBERED',
        },
      }),
      this.prisma.favoriteWord.count({
        where: { userId: targetUserId },
      }),
      this.prisma.userAchievement.count({
        where: { userId: targetUserId },
      }),
      this.prisma.quizAttempt.count({
        where: { userId: targetUserId },
      }),
      this.prisma.studyLog.count({
        where: { userId: targetUserId },
      }),
      this.prisma.userAchievement.findMany({
        where: { userId: targetUserId },
        orderBy: {
          earnedAt: 'desc',
        },
        take: 4,
        select: {
          earnedAt: true,
          achievement: {
            select: {
              id: true,
              name: true,
              iconUrl: true,
            },
          },
        },
      }),
      this.prisma.topic.findMany({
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
                  userId: targetUserId,
                },
                select: {
                  id: true,
                },
                take: 1,
              },
            },
          },
        },
      }),
    ]);

    const topTopics = topicProgress
      .map((topic) => {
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
      })
      .filter((topic) => topic.learnedWords > 0)
      .sort((first, second) => {
        if (second.percent !== first.percent) {
          return second.percent - first.percent;
        }

        return second.learnedWords - first.learnedWords;
      })
      .slice(0, 4);

    return {
      user: targetUser,
      relationship: this.buildRelationship(currentUserId, targetUserId, connection),
      stats: {
        totalLearnedWords,
        rememberedWords,
        favoriteWords,
        achievementCount,
        quizAttempts,
        studyDays,
      },
      recentAchievements: recentAchievements.map((entry) => ({
        id: entry.achievement.id,
        name: entry.achievement.name,
        iconUrl: entry.achievement.iconUrl,
        earnedAt: entry.earnedAt,
      })),
      topTopics,
    };
  }

  async getFriends(currentUserId: string) {
    await this.findActiveUserOrThrow(currentUserId);

    const connections = await this.prisma.userConnection.findMany({
      where: {
        status: UserConnectionStatus.ACCEPTED,
        OR: [{ userAId: currentUserId }, { userBId: currentUserId }],
      },
      orderBy: [{ respondedAt: 'desc' }, { updatedAt: 'desc' }],
      select: {
        ...connectionSelect,
        userA: {
          select: socialUserSelect,
        },
        userB: {
          select: socialUserSelect,
        },
      },
    });

    return connections.map((connection) => {
      const friend =
        connection.userA.id === currentUserId ? connection.userB : connection.userA;

      return {
        connectionId: connection.id,
        friendsSince: connection.respondedAt ?? connection.updatedAt,
        user: friend,
      };
    });
  }

  async getFriendRequests(currentUserId: string) {
    await this.findActiveUserOrThrow(currentUserId);

    const pendingConnections = await this.prisma.userConnection.findMany({
      where: {
        status: UserConnectionStatus.PENDING,
        OR: [{ userAId: currentUserId }, { userBId: currentUserId }],
      },
      orderBy: {
        createdAt: 'desc',
      },
      select: {
        ...connectionSelect,
        userA: {
          select: socialUserSelect,
        },
        userB: {
          select: socialUserSelect,
        },
      },
    });

    const incoming = pendingConnections
      .filter((connection) => connection.requestedById !== currentUserId)
      .map((connection) => ({
        connectionId: connection.id,
        createdAt: connection.createdAt,
        requestedById: connection.requestedById,
        user: connection.userA.id === currentUserId ? connection.userB : connection.userA,
      }));

    const outgoing = pendingConnections
      .filter((connection) => connection.requestedById === currentUserId)
      .map((connection) => ({
        connectionId: connection.id,
        createdAt: connection.createdAt,
        requestedById: connection.requestedById,
        user: connection.userA.id === currentUserId ? connection.userB : connection.userA,
      }));

    return {
      incoming,
      outgoing,
    };
  }

  async sendFriendRequest(currentUserId: string, targetUserId: string) {
    await this.findActiveUserOrThrow(currentUserId);

    if (currentUserId === targetUserId) {
      throw new BadRequestException('You cannot send a friend request to yourself');
    }

    const targetUser = await this.findActiveStudentUserOrThrow(targetUserId);
    const { userAId, userBId } = this.normalizeUserPair(currentUserId, targetUserId);
    const existingConnection = await this.prisma.userConnection.findUnique({
      where: {
        userAId_userBId: {
          userAId,
          userBId,
        },
      },
      select: connectionSelect,
    });

    let connection: UserConnectionSummary;

    if (!existingConnection) {
      connection = await this.prisma.userConnection.create({
        data: {
          userAId,
          userBId,
          requestedById: currentUserId,
          status: UserConnectionStatus.PENDING,
          respondedAt: null,
        },
        select: connectionSelect,
      });
    } else if (existingConnection.status === UserConnectionStatus.ACCEPTED) {
      throw new BadRequestException('You are already friends with this user');
    } else if (existingConnection.status === UserConnectionStatus.PENDING) {
      if (existingConnection.requestedById === currentUserId) {
        throw new BadRequestException('Friend request already sent');
      }

      throw new BadRequestException(
        'This user already sent you a request. Accept it from your requests list.',
      );
    } else {
      connection = await this.prisma.userConnection.update({
        where: {
          id: existingConnection.id,
        },
        data: {
          requestedById: currentUserId,
          status: UserConnectionStatus.PENDING,
          respondedAt: null,
        },
        select: connectionSelect,
      });
    }

    return {
      connectionId: connection.id,
      targetUser,
      relationship: this.buildRelationship(currentUserId, targetUserId, connection),
    };
  }

  async respondToFriendRequest(
    currentUserId: string,
    connectionId: string,
    dto: RespondFriendRequestDto,
  ) {
    await this.findActiveUserOrThrow(currentUserId);

    const connection = await this.prisma.userConnection.findUnique({
      where: {
        id: connectionId,
      },
      select: {
        ...connectionSelect,
        userA: {
          select: socialUserSelect,
        },
        userB: {
          select: socialUserSelect,
        },
      },
    });

    if (!connection) {
      throw new NotFoundException('Friend request not found');
    }

    if (connection.status !== UserConnectionStatus.PENDING) {
      throw new BadRequestException('This friend request has already been handled');
    }

    if (connection.requestedById === currentUserId) {
      throw new BadRequestException('You cannot respond to your own friend request');
    }

    if (connection.userA.id !== currentUserId && connection.userB.id !== currentUserId) {
      throw new NotFoundException('Friend request not found');
    }

    const status =
      dto.action === 'ACCEPT'
        ? UserConnectionStatus.ACCEPTED
        : UserConnectionStatus.DECLINED;

    const updatedConnection = await this.prisma.userConnection.update({
      where: {
        id: connectionId,
      },
      data: {
        status,
        respondedAt: new Date(),
      },
      select: connectionSelect,
    });

    const targetUser =
      connection.userA.id === currentUserId ? connection.userB : connection.userA;

    return {
      connectionId: updatedConnection.id,
      targetUser,
      relationship: this.buildRelationship(
        currentUserId,
        targetUser.id,
        updatedConnection,
      ),
    };
  }

  async getWorldChatMessages(currentUserId: string, query: ChatMessagesQueryDto) {
    await this.findActiveUserOrThrow(currentUserId);

    const limit = query.limit ?? 40;
    const messages = await this.prisma.worldChatMessage.findMany({
      orderBy: {
        createdAt: 'desc',
      },
      take: limit,
      select: {
        id: true,
        message: true,
        createdAt: true,
        user: {
          select: messageUserSelect,
        },
      },
    });

    return messages.reverse();
  }

  async postWorldChatMessage(currentUserId: string, dto: SendChatMessageDto) {
    await this.findActiveUserOrThrow(currentUserId);

    return this.prisma.worldChatMessage.create({
      data: {
        userId: currentUserId,
        message: this.normalizeMessage(dto.message),
      },
      select: {
        id: true,
        message: true,
        createdAt: true,
        user: {
          select: messageUserSelect,
        },
      },
    });
  }

  async getDirectMessages(
    currentUserId: string,
    friendId: string,
    query: ChatMessagesQueryDto,
  ) {
    await this.findActiveUserOrThrow(currentUserId);
    const friend = await this.findActiveStudentUserOrThrow(friendId);
    await this.findAcceptedConnectionOrThrow(currentUserId, friendId);

    const limit = query.limit ?? 40;
    const messages = await this.prisma.directMessage.findMany({
      where: {
        OR: [
          {
            senderId: currentUserId,
            recipientId: friendId,
          },
          {
            senderId: friendId,
            recipientId: currentUserId,
          },
        ],
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: limit,
      select: {
        id: true,
        senderId: true,
        recipientId: true,
        message: true,
        createdAt: true,
      },
    });

    return {
      friend,
      messages: messages.reverse(),
    };
  }

  async postDirectMessage(
    currentUserId: string,
    friendId: string,
    dto: SendChatMessageDto,
  ) {
    await this.findActiveUserOrThrow(currentUserId);
    await this.findActiveStudentUserOrThrow(friendId);
    await this.findAcceptedConnectionOrThrow(currentUserId, friendId);

    return this.prisma.directMessage.create({
      data: {
        senderId: currentUserId,
        recipientId: friendId,
        message: this.normalizeMessage(dto.message),
      },
      select: {
        id: true,
        senderId: true,
        recipientId: true,
        message: true,
        createdAt: true,
      },
    });
  }

  private async findActiveUserOrThrow(userId: string): Promise<User> {
    const user = await this.prisma.user.findUnique({
      where: {
        id: userId,
      },
    });

    if (!user || !user.isActive) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  private async findActiveStudentUserOrThrow(userId: string): Promise<SocialUserSummary> {
    const user = await this.prisma.user.findFirst({
      where: {
        id: userId,
        isActive: true,
        role: Role.STUDENT,
      },
      select: socialUserSelect,
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  private async findAcceptedConnectionOrThrow(currentUserId: string, friendId: string) {
    const connection = await this.findConnectionBetweenUsers(currentUserId, friendId);

    if (!connection || connection.status !== UserConnectionStatus.ACCEPTED) {
      throw new BadRequestException('You can only chat privately with accepted friends');
    }

    return connection;
  }

  private async findConnectionBetweenUsers(userId: string, otherUserId: string) {
    const { userAId, userBId } = this.normalizeUserPair(userId, otherUserId);

    return this.prisma.userConnection.findUnique({
      where: {
        userAId_userBId: {
          userAId,
          userBId,
        },
      },
      select: connectionSelect,
    });
  }

  private async getRelationshipMap(currentUserId: string, otherUserIds: string[]) {
    if (otherUserIds.length === 0) {
      return new Map<string, UserConnectionSummary>();
    }

    const connections = await this.prisma.userConnection.findMany({
      where: {
        OR: [
          {
            userAId: currentUserId,
            userBId: {
              in: otherUserIds,
            },
          },
          {
            userBId: currentUserId,
            userAId: {
              in: otherUserIds,
            },
          },
        ],
      },
      select: connectionSelect,
    });

    return new Map(
      connections.map((connection) => [
        connection.userAId === currentUserId ? connection.userBId : connection.userAId,
        connection,
      ]),
    );
  }

  private buildRelationship(
    currentUserId: string,
    targetUserId: string,
    connection: UserConnectionSummary | null | undefined,
  ) {
    if (currentUserId === targetUserId) {
      return {
        status: 'SELF' as SocialRelationshipStatus,
        connectionId: null,
        requestedById: null,
        canSendRequest: false,
        canMessage: false,
      };
    }

    if (!connection || connection.status === UserConnectionStatus.DECLINED) {
      return {
        status: 'NONE' as SocialRelationshipStatus,
        connectionId: connection?.id ?? null,
        requestedById: connection?.requestedById ?? null,
        canSendRequest: true,
        canMessage: false,
      };
    }

    if (connection.status === UserConnectionStatus.ACCEPTED) {
      return {
        status: 'FRIENDS' as SocialRelationshipStatus,
        connectionId: connection.id,
        requestedById: connection.requestedById,
        canSendRequest: false,
        canMessage: true,
      };
    }

    if (connection.requestedById === currentUserId) {
      return {
        status: 'PENDING_SENT' as SocialRelationshipStatus,
        connectionId: connection.id,
        requestedById: connection.requestedById,
        canSendRequest: false,
        canMessage: false,
      };
    }

    return {
      status: 'PENDING_RECEIVED' as SocialRelationshipStatus,
      connectionId: connection.id,
      requestedById: connection.requestedById,
      canSendRequest: false,
      canMessage: false,
    };
  }

  private normalizeMessage(message: string): string {
    const normalized = message.trim();

    if (normalized.length === 0) {
      throw new BadRequestException('Message cannot be empty');
    }

    return normalized;
  }

  private normalizeUserPair(userId: string, otherUserId: string) {
    return userId < otherUserId
      ? { userAId: userId, userBId: otherUserId }
      : { userAId: otherUserId, userBId: userId };
  }
}
