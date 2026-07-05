import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { Role } from '@prisma/client';

import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { AdminUserQueryDto } from './dto/admin-user-query.dto';
import { UpdateUserStatusDto } from './dto/update-user-status.dto';
import { UsersService } from './users.service';

@ApiTags('Admin', 'Users')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
@Controller('admin/users')
export class AdminUsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @ApiOperation({ summary: 'Get users with filters and pagination (admin only)' })
  @ApiQuery({
    name: 'keyword',
    required: false,
    type: String,
    description: 'Search users by full name or email.',
    example: 'student',
  })
  @ApiQuery({
    name: 'role',
    required: false,
    enum: Role,
    description: 'Filter users by role.',
  })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: 'Page number, default is 1.',
    example: 1,
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Page size, default is 10.',
    example: 10,
  })
  async findAll(@Query() query: AdminUserQueryDto) {
    const data = await this.usersService.findAllForAdmin(query);

    return {
      success: true as const,
      message: 'Users retrieved successfully',
      data,
    };
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Update a user active status (admin only)' })
  @ApiParam({ name: 'id', description: 'User id', format: 'uuid' })
  async updateStatus(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() updateUserStatusDto: UpdateUserStatusDto,
    @CurrentUser('id') currentUserId: string,
  ) {
    const data = await this.usersService.updateStatusForAdmin(
      id,
      updateUserStatusDto.isActive,
      currentUserId,
    );

    return {
      success: true as const,
      message: 'User status updated successfully',
      data,
    };
  }
}
