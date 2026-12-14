import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Role } from '@prisma/client';
import { ROLES_KEY } from '../../common/decorators/roles.decorator';
import type { AuthRequest } from '../../common/types/jwt-payload.type';

/**
 * Guard kiểm tra phân quyền theo vai trò (Role-Based Authorization - RBAC).
 * LƯU Ý: Luôn đặt SAU JwtAuthGuard -> @UseGuards(JwtAuthGuard, RolesGuard)
 * để đảm bảo `req.user` đã được Passport gắn sẵn trước khi kiểm tra `user.role`.
 */
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    // 1. Đọc danh sách role yêu cầu từ @Roles(...) gắn trên route hoặc controller
    const requiredRoles = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    // 2. Nếu route không gắn @Roles() => không giới hạn role, cho qua
    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    // 3. Lấy user đã được JwtAuthGuard (JwtStrategy) gắn vào request
    const request = context.switchToHttp().getRequest<AuthRequest>();
    const user = request.user;

    // 4. Kiểm tra role của user có nằm trong danh sách được phép không
    if (!user || !requiredRoles.includes(user.role)) {
      throw new ForbiddenException(
        `Bạn không có quyền thực hiện hành động này (yêu cầu quyền: ${requiredRoles.join(', ')})`,
      );
    }

    return true;
  }
}
