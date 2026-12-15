import {
  Injectable,
  InternalServerErrorException,
  Logger,
  NestMiddleware,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NextFunction, Request, Response } from 'express';
import { REQUIRED_ENV_VARS } from '../../config/env.validation';

/**
 * Middleware kiểm tra các biến môi trường quan trọng:
 * 1. Khi ứng dụng khởi động (constructor): xác nhận đầy đủ biến bắt buộc và ghi log.
 * 2. Khi xử lý request (use): đảm bảo cấu hình luôn hợp lệ trước khi đi vào Controller.
 */
@Injectable()
export class EnvCheckMiddleware implements NestMiddleware {
  private readonly logger = new Logger(EnvCheckMiddleware.name);

  constructor(private readonly configService: ConfigService) {
    const missing = this.getMissingEnvVars();
    if (missing.length > 0) {
      const message = `Thiếu biến môi trường quan trọng khi khởi động: ${missing.join(', ')}`;
      this.logger.error(message);
      throw new Error(message);
    }

    const port = this.configService.get<number>('PORT', 3000);
    const nodeEnv = this.configService.get<string>('NODE_ENV', 'development');
    this.logger.log(
      `Biến môi trường hợp lệ (${REQUIRED_ENV_VARS.join(', ')}, PORT=${port}, NODE_ENV=${nodeEnv})`,
    );
  }

  use(_req: Request, _res: Response, next: NextFunction): void {
    const missing = this.getMissingEnvVars();
    if (missing.length > 0) {
      throw new InternalServerErrorException(
        `Server thiếu cấu hình biến môi trường: ${missing.join(', ')}`,
      );
    }
    next();
  }

  private getMissingEnvVars(): string[] {
    return REQUIRED_ENV_VARS.filter((key) => {
      const value = this.configService.get<string>(key);
      return !value || value.trim().length === 0;
    });
  }
}
