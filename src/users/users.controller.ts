import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { SWAGGER_AUTH_NAME } from '../config/swagger.config';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { JwtPayload } from '../common/types/jwt-payload.type';

// Toàn bộ route /users được bảo vệ bởi JwtAuthGuard (cần Bearer token)
@ApiTags('Users')
@ApiBearerAuth(SWAGGER_AUTH_NAME)
@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  // 1. GET /users - Danh sách users (kèm profile + số lượng posts)
  @Get()
  @ApiOperation({ summary: 'Lấy danh sách tất cả người dùng' })
  @ApiResponse({
    status: 200,
    description: 'Danh sách users (không bao gồm password)',
  })
  @ApiResponse({ status: 401, description: 'Chưa đăng nhập' })
  getAllUsers() {
    return this.usersService.findAll();
  }

  // 2. GET /users/:id - Chi tiết user (kèm profile + danh sách posts)
  @Get(':id')
  @ApiOperation({ summary: 'Lấy chi tiết người dùng theo ID' })
  @ApiParam({
    name: 'id',
    type: Number,
    example: 1,
    description: 'ID người dùng',
  })
  @ApiResponse({
    status: 200,
    description: 'Chi tiết user kèm profile và posts',
  })
  @ApiResponse({ status: 400, description: 'ID không phải số nguyên' })
  @ApiResponse({ status: 401, description: 'Chưa đăng nhập' })
  @ApiResponse({ status: 404, description: 'Không tìm thấy người dùng' })
  getUserById(@Param('id', ParseIntPipe) id: number) {
    return this.usersService.findOne(id);
  }

  // 3. POST /users - Tạo user (password được hash). Người dùng mới nên dùng /auth/register
  @Post()
  @ApiOperation({ summary: 'Tạo người dùng mới' })
  @ApiResponse({ status: 201, description: 'Tạo user thành công' })
  @ApiResponse({ status: 400, description: 'Dữ liệu không hợp lệ' })
  @ApiResponse({ status: 401, description: 'Chưa đăng nhập' })
  @ApiResponse({ status: 409, description: 'Email đã tồn tại' })
  createUser(@Body() createUserDto: CreateUserDto) {
    return this.usersService.create(createUserDto);
  }

  // 4. PUT /users/:id - Cập nhật user (chỉ chính chủ)
  @Put(':id')
  @ApiOperation({
    summary: 'Cập nhật thông tin người dùng',
    description: 'Chỉ chính chủ tài khoản mới được phép cập nhật.',
  })
  @ApiParam({
    name: 'id',
    type: Number,
    example: 1,
    description: 'ID người dùng',
  })
  @ApiResponse({ status: 200, description: 'Cập nhật thành công' })
  @ApiResponse({ status: 400, description: 'Dữ liệu không hợp lệ' })
  @ApiResponse({ status: 401, description: 'Chưa đăng nhập' })
  @ApiResponse({
    status: 403,
    description: 'Không có quyền sửa tài khoản người khác',
  })
  @ApiResponse({ status: 404, description: 'Không tìm thấy người dùng' })
  @ApiResponse({ status: 409, description: 'Email mới bị trùng' })
  updateUser(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateUserDto: UpdateUserDto,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.usersService.update(id, updateUserDto, user.sub);
  }

  // 5. DELETE /users/:id - Xóa user (chỉ chính chủ, cascade profile & posts)
  @Delete(':id')
  @ApiOperation({
    summary: 'Xóa tài khoản người dùng',
    description:
      'Chỉ chính chủ mới được phép xóa. Tự động cascade xóa profile và posts liên quan.',
  })
  @ApiParam({
    name: 'id',
    type: Number,
    example: 1,
    description: 'ID người dùng',
  })
  @ApiResponse({ status: 200, description: 'Xóa thành công' })
  @ApiResponse({ status: 401, description: 'Chưa đăng nhập' })
  @ApiResponse({
    status: 403,
    description: 'Không có quyền xóa tài khoản người khác',
  })
  @ApiResponse({ status: 404, description: 'Không tìm thấy người dùng' })
  deleteUser(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.usersService.remove(id, user.sub);
  }
}
