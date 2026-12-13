import {
  Injectable,
  NestMiddleware,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { NextFunction, Response } from 'express';
import type { AuthRequest, JwtPayload } from '../types/jwt-payload.type';

/**
 * Middleware kiểm tra JWT trước khi request vào Controller.
 * Luồng: Header "Authorization: Bearer <token>" -> verify -> gắn req.user -> next()
 */
@Injectable()
export class AuthMiddleware implements NestMiddleware {
  constructor(private readonly jwtService: JwtService) {}

  async use(req: AuthRequest, _res: Response, next: NextFunction) {
    const token = this.extractTokenFromHeader(req);
    if (!token) {
      throw new UnauthorizedException(
        'Thiếu access token. Hãy gửi header Authorization: Bearer token',
      );
    }

    try {
      // verifyAsync kiểm tra chữ ký (JWT_SECRET) và hạn sử dụng (exp)
      const payload = await this.jwtService.verifyAsync<JwtPayload>(token);
      req.user = payload; // Controller phía sau lấy qua @CurrentUser()
    } catch {
      throw new UnauthorizedException('Token không hợp lệ hoặc đã hết hạn');
    }

    next();
  }

  private extractTokenFromHeader(req: AuthRequest): string | undefined {
    const [type, token] = req.headers.authorization?.split(' ') ?? [];
    return type === 'Bearer' ? token : undefined;
  }
}
