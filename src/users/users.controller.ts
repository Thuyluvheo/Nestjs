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
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { JwtPayload } from '../common/types/jwt-payload.type';

// Toàn bộ route /users được bảo vệ bởi JwtAuthGuard (cần Bearer token)
@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  // 1. GET /users - Danh sách users (kèm profile + số lượng posts)
  @Get()
  getAllUsers() {
    return this.usersService.findAll();
  }

  // 2. GET /users/:id - Chi tiết user (kèm profile + danh sách posts)
  @Get(':id')
  getUserById(@Param('id', ParseIntPipe) id: number) {
    return this.usersService.findOne(id);
  }

  // 3. POST /users - Tạo user (password được hash). Người dùng mới nên dùng /auth/register
  @Post()
  createUser(@Body() createUserDto: CreateUserDto) {
    return this.usersService.create(createUserDto);
  }

  // 4. PUT /users/:id - Cập nhật user (chỉ chính chủ)
  @Put(':id')
  updateUser(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateUserDto: UpdateUserDto,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.usersService.update(id, updateUserDto, user.sub);
  }

  // 5. DELETE /users/:id - Xóa user (chỉ chính chủ, cascade profile & posts)
  @Delete(':id')
  deleteUser(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.usersService.remove(id, user.sub);
  }
}
