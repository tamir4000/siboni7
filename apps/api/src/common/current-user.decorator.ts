import { createParamDecorator, type ExecutionContext } from '@nestjs/common';

export interface AuthedUser {
  sub: string;
  role: 'CUSTOMER' | 'OWNER';
  email: string;
}

export const CurrentUser = createParamDecorator(
  (_: unknown, ctx: ExecutionContext): AuthedUser => {
    const req = ctx.switchToHttp().getRequest<{ user: AuthedUser }>();
    return req.user;
  },
);
