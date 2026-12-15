import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { JwtPayload } from '../common/types/jwt-payload.type';
import { SWAGGER_AUTH_NAME } from '../config/swagger.config';
import { UsersService } from '../users/users.service';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly usersService: UsersService,
  ) {}

  // POST /auth/register - public (không cần token)
  @Post('register')
  @ApiOperation({
    summary: 'Đăng ký tài khoản mới',
    description:
      'Tạo tài khoản mới với role mặc định là `user`, mật khẩu được hash bằng bcrypt.',
  })
  @ApiResponse({ status: 201, description: 'Đăng ký thành công' })
  @ApiResponse({ status: 400, description: 'Dữ liệu đầu vào không hợp lệ' })
  @ApiResponse({ status: 409, description: 'Email đã tồn tại' })
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  // POST /auth/login - public, trả về { access_token }
  @Post('login')
  @HttpCode(HttpStatus.OK) // login không tạo resource mới => 200 thay vì 201
  @ApiOperation({
    summary: 'Đăng nhập lấy JWT access_token',
    description:
      'Xác thực email & mật khẩu, trả về `{ access_token }` dùng cho nút Authorize trên Swagger.',
  })
  @ApiResponse({ status: 200, description: 'Đăng nhập thành công' })
  @ApiResponse({ status: 400, description: 'Thiếu email hoặc mật khẩu' })
  @ApiResponse({ status: 401, description: 'Sai email hoặc mật khẩu' })
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  // GET /auth/me - cần token (được bảo vệ bởi JwtAuthGuard)
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth(SWAGGER_AUTH_NAME)
  @Get('me')
  @ApiOperation({
    summary: 'Xem thông tin người dùng hiện tại',
    description:
      'Trả về thông tin user từ JWT kèm `role`, `profile` và `posts`.',
  })
  @ApiResponse({ status: 200, description: 'Lấy thông tin thành công' })
  @ApiResponse({ status: 401, description: 'Thiếu hoặc sai Bearer token' })
  getMe(@CurrentUser() user: JwtPayload) {
    return this.usersService.findOne(user.sub);
  }
}
