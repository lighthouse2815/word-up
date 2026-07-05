import type { User } from '@prisma/client';
import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export type AuthenticatedUser = Omit<User, 'passwordHash'>;

export const CurrentUser = createParamDecorator(
  (data: keyof AuthenticatedUser | undefined, context: ExecutionContext) => {
    const request = context.switchToHttp().getRequest();
    const user = request.user as AuthenticatedUser | undefined;

    return data ? user?.[data] : user;
  },
);
