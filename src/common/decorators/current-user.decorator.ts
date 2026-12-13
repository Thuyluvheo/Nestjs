import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { AuthRequest, JwtPayload } from '../types/jwt-payload.type';

/**
 * Lấy thông tin user đã đăng nhập (do AuthMiddleware gắn vào req.user).
 * Cách dùng trong controller: create(@CurrentUser() user: JwtPayload)
 */
export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): JwtPayload => {
    const request = ctx.switchToHttp().getRequest<AuthRequest>();
    return request.user;
  },
);
