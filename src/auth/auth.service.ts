import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import type { JwtPayload } from '../common/types/jwt-payload.type';
import { UsersService } from '../users/users.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  // POST /auth/register
  // UsersService.create đã lo: validate, hash password bằng bcrypt, bắt trùng email (409)
  async register(dto: RegisterDto) {
    const user = await this.usersService.create(dto);
    return { message: 'Đăng ký thành công', user };
  }

  // POST /auth/login
  async login(dto: LoginDto): Promise<{ access_token: string }> {
    if (!dto?.email || !dto?.password) {
      throw new BadRequestException('email và password là bắt buộc');
    }

    // 1. Tìm user theo email (lấy cả password đã hash để so sánh)
    const user = await this.usersService.findByEmailWithPassword(dto.email);

    // 2. So khớp mật khẩu: bcrypt.compare(plain, hash)
    // Dùng chung 1 thông báo lỗi để không tiết lộ email nào đã tồn tại
    const isMatch = user && (await bcrypt.compare(dto.password, user.password));
    if (!user || !isMatch) {
      throw new UnauthorizedException('Email hoặc mật khẩu không đúng');
    }

    // 3. Ký JWT với payload tối thiểu (KHÔNG chứa password)
    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };
    return { access_token: await this.jwtService.signAsync(payload) };
  }
}
