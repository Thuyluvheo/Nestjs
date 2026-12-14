import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

/**
 * Guard bảo vệ API bằng Passport JwtStrategy ('jwt').
 * - Thiếu token / token sai / hết hạn => tự động trả 401 Unauthorized.
 * - Hợp lệ => chạy JwtStrategy.validate() và gắn kết quả vào req.user.
 */
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') { }