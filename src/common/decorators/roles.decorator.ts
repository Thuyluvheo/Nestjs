import { SetMetadata } from '@nestjs/common';
import type { Role } from '@prisma/client';

// Khóa metadata dùng chung giữa @Roles() (ghi nhãn) và RolesGuard (đọc nhãn)
export const ROLES_KEY = 'roles';

/**
 * Decorator gắn danh sách role được phép truy cập vào Controller hoặc Route.
 * Ví dụ: @Roles(Role.admin) hoặc @Roles(Role.user, Role.admin)
 */
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);
