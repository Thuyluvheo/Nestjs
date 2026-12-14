import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import type { JwtPayload } from '../../common/types/jwt-payload.type';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
    constructor(
        configService: ConfigService,
        private readonly prisma: PrismaService,
    ) {
        super({
            // 1. Tự động lấy JWT từ Header: Authorization: Bearer <token>
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            // 2. Từ chối nếu token đã hết hạn (exp)
            ignoreExpiration: false,
            // 3. Khóa bí mật để verify chữ ký (đọc từ .env)
            secretOrKey: configService.getOrThrow<string>('JWT_SECRET'),
        });
    }

    /**
     * Passport tự gọi hàm này SAU KHI kiểm tra chữ ký & hạn token thành công.
     * Giá trị return ở đây sẽ tự động được Passport gắn vào `req.user`.
     */
    async validate(payload: JwtPayload): Promise<JwtPayload> {
        // Kiểm tra user vẫn còn tồn tại trong DB và lấy role mới nhất
        const user = await this.prisma.user.findUnique({
            where: { id: payload.sub },
            select: { id: true, email: true, role: true },
        });

        if (!user) {
            throw new UnauthorizedException('Tài khoản không còn tồn tại');
        }

        return {
            sub: user.id,
            email: user.email,
            role: user.role,
        };
    }
}