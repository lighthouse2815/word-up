import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';

import {
  AuthenticatedUser,
  CurrentUser,
} from '../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { ChatMessagesQueryDto } from './dto/chat-messages-query.dto';
import { RespondFriendRequestDto } from './dto/respond-friend-request.dto';
import { SearchSocialUsersQueryDto } from './dto/search-social-users-query.dto';
import { SendChatMessageDto } from './dto/send-chat-message.dto';
import { SocialService } from './social.service';

@ApiTags('Social')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('social')
export class SocialController {
  constructor(private readonly socialService: SocialService) {}

  @Get('users')
  @ApiOperation({ summary: 'Search active student users for the community page' })
  @ApiQuery({
    name: 'keyword',
    required: false,
    type: String,
    description: 'Optional keyword matched against name or email.',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Maximum number of users to return.',
  })
  async searchUsers(
    @CurrentUser('id') userId: AuthenticatedUser['id'],
    @Query() query: SearchSocialUsersQueryDto,
  ) {
    const data = await this.socialService.searchUsers(userId, query);

    return {
      success: true as const,
      message: 'Community users retrieved successfully',
      data,
    };
  }

  @Get('profiles/:userId')
  @ApiOperation({ summary: 'Get the public social profile of a student user' })
  async getPublicProfile(
    @CurrentUser('id') currentUserId: AuthenticatedUser['id'],
    @Param('userId') userId: string,
  ) {
    const data = await this.socialService.getPublicProfile(currentUserId, userId);

    return {
      success: true as const,
      message: 'Public profile retrieved successfully',
      data,
    };
  }

  @Get('friends')
  @ApiOperation({ summary: 'Get the accepted friends of the current user' })
  async getFriends(@CurrentUser('id') userId: AuthenticatedUser['id']) {
    const data = await this.socialService.getFriends(userId);

    return {
      success: true as const,
      message: 'Friends retrieved successfully',
      data,
    };
  }

  @Get('friend-requests')
  @ApiOperation({
    summary: 'Get incoming and outgoing pending friend requests for the current user',
  })
  async getFriendRequests(@CurrentUser('id') userId: AuthenticatedUser['id']) {
    const data = await this.socialService.getFriendRequests(userId);

    return {
      success: true as const,
      message: 'Friend requests retrieved successfully',
      data,
    };
  }

  @Post('friend-requests/:targetUserId')
  @ApiOperation({ summary: 'Send or resend a friend request to another student' })
  async sendFriendRequest(
    @CurrentUser('id') currentUserId: AuthenticatedUser['id'],
    @Param('targetUserId') targetUserId: string,
  ) {
    const data = await this.socialService.sendFriendRequest(currentUserId, targetUserId);

    return {
      success: true as const,
      message: 'Friend request sent successfully',
      data,
    };
  }

  @Patch('friend-requests/:connectionId')
  @ApiOperation({ summary: 'Accept or decline a pending friend request' })
  async respondFriendRequest(
    @CurrentUser('id') currentUserId: AuthenticatedUser['id'],
    @Param('connectionId') connectionId: string,
    @Body() dto: RespondFriendRequestDto,
  ) {
    const data = await this.socialService.respondToFriendRequest(
      currentUserId,
      connectionId,
      dto,
    );

    return {
      success: true as const,
      message: 'Friend request updated successfully',
      data,
    };
  }

  @Get('chat/world')
  @ApiOperation({ summary: 'Get latest world chat messages' })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Maximum number of latest messages to return.',
  })
  async getWorldChatMessages(
    @CurrentUser('id') currentUserId: AuthenticatedUser['id'],
    @Query() query: ChatMessagesQueryDto,
  ) {
    const data = await this.socialService.getWorldChatMessages(currentUserId, query);

    return {
      success: true as const,
      message: 'World chat messages retrieved successfully',
      data,
    };
  }

  @Post('chat/world')
  @ApiOperation({ summary: 'Post a new message to the world chat room' })
  async postWorldChatMessage(
    @CurrentUser('id') currentUserId: AuthenticatedUser['id'],
    @Body() dto: SendChatMessageDto,
  ) {
    const data = await this.socialService.postWorldChatMessage(currentUserId, dto);

    return {
      success: true as const,
      message: 'World chat message sent successfully',
      data,
    };
  }

  @Get('chat/direct/:friendId')
  @ApiOperation({ summary: 'Get the private chat history with a friend' })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Maximum number of latest messages to return.',
  })
  async getDirectMessages(
    @CurrentUser('id') currentUserId: AuthenticatedUser['id'],
    @Param('friendId') friendId: string,
    @Query() query: ChatMessagesQueryDto,
  ) {
    const data = await this.socialService.getDirectMessages(
      currentUserId,
      friendId,
      query,
    );

    return {
      success: true as const,
      message: 'Direct chat messages retrieved successfully',
      data,
    };
  }

  @Post('chat/direct/:friendId')
  @ApiOperation({ summary: 'Send a private message to a friend' })
  async postDirectMessage(
    @CurrentUser('id') currentUserId: AuthenticatedUser['id'],
    @Param('friendId') friendId: string,
    @Body() dto: SendChatMessageDto,
  ) {
    const data = await this.socialService.postDirectMessage(
      currentUserId,
      friendId,
      dto,
    );

    return {
      success: true as const,
      message: 'Direct chat message sent successfully',
      data,
    };
  }
}
