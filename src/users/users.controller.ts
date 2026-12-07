import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  ParseIntPipe,
} from '@nestjs/common';
import type { User } from '@prisma/client';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  // 1. GET /users - Lấy danh sách toàn bộ users từ PostgreSQL
  @Get()
  getAllUsers(): Promise<User[]> {
    return this.usersService.findAll();
  }

  // 2. GET /users/:id - Lấy thông tin 1 user theo ID
  @Get(':id')
  getUserById(@Param('id', ParseIntPipe) id: number): Promise<User> {
    return this.usersService.findOne(id);
  }

  // 3. POST /users - Tạo mới 1 user lưu vào PostgreSQL
  @Post()
  createUser(@Body() createUserDto: CreateUserDto): Promise<User> {
    return this.usersService.create(createUserDto);
  }

  // 4. PUT /users/:id - Cập nhật thông tin user trong PostgreSQL
  @Put(':id')
  updateUser(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateUserDto: UpdateUserDto,
  ): Promise<User> {
    return this.usersService.update(id, updateUserDto);
  }

  // 5. DELETE /users/:id - Xóa 1 user khỏi PostgreSQL
  @Delete(':id')
  deleteUser(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<{ message: string; deletedUser: User }> {
    return this.usersService.remove(id);
  }
}
