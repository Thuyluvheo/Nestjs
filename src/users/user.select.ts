import { Prisma } from '@prisma/client';

/**
 * Các trường "an toàn" của User được phép trả về cho client.
 * Dùng `select` thay vì trả nguyên object để KHÔNG BAO GIỜ lộ trường `password`.
 */
export const userPublicSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.UserSelect;

// Kiểu dữ liệu User đã bỏ password (Prisma tự suy ra từ select ở trên)
export type PublicUser = Prisma.UserGetPayload<{
  select: typeof userPublicSelect;
}>;
