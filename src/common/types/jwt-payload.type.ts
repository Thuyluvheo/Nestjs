import type { Role } from '@prisma/client';
import type { Request } from 'express';

// Dữ liệu được ký vào JWT (payload). KHÔNG chứa thông tin nhạy cảm như password.
export interface JwtPayload {
  sub: number; // "subject" - id của user (quy ước chuẩn của JWT)
  email: string;
  role: Role; // 'user' hoặc 'admin'
}

// Request sau khi đi qua AuthMiddleware sẽ có thêm req.user
export interface AuthRequest extends Request {
  user: JwtPayload;
}
