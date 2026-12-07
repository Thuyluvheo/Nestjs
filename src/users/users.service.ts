import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import type { User } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  // Inject PrismaService để thao tác trực tiếp với PostgreSQL
  constructor(private readonly prisma: PrismaService) {}

  // 1. Lấy tất cả user (GET /users)
  async findAll(): Promise<User[]> {
    return this.prisma.user.findMany({
      orderBy: { id: 'asc' },
    });
  }

  // 2. Lấy 1 user theo ID (GET /users/:id)
  async findOne(id: number): Promise<User> {
    const user = await this.prisma.user.findUnique({
      where: { id },
    });

    if (!user) {
      throw new NotFoundException(`Không tìm thấy user với id: ${id}`);
    }

    return user;
  }

  // 3. Tạo mới user (POST /users)
  async create(createUserDto: CreateUserDto): Promise<User> {
    if (!createUserDto?.name || !createUserDto?.email) {
      throw new BadRequestException('name và email là bắt buộc');
    }

    try {
      return await this.prisma.user.create({
        data: {
          name: createUserDto.name,
          email: createUserDto.email,
        },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          `Email "${createUserDto.email}" đã tồn tại trong hệ thống`,
        );
      }
      throw error;
    }
  }

  // 4. Cập nhật user theo ID (PUT /users/:id)
  async update(id: number, updateUserDto: UpdateUserDto): Promise<User> {
    await this.findOne(id); // Kiểm tra user có tồn tại không (404 nếu không có)

    try {
      return await this.prisma.user.update({
        where: { id },
        data: {
          ...(updateUserDto?.name !== undefined && {
            name: updateUserDto.name,
          }),
          ...(updateUserDto?.email !== undefined && {
            email: updateUserDto.email,
          }),
        },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          `Email "${updateUserDto.email}" đã được sử dụng bởi user khác`,
        );
      }
      throw error;
    }
  }

  // 5. Xóa user theo ID (DELETE /users/:id)
  async remove(id: number): Promise<{ message: string; deletedUser: User }> {
    await this.findOne(id); // Kiểm tra tồn tại trước khi xóa

    const deletedUser = await this.prisma.user.delete({
      where: { id },
    });

    return {
      message: `Đã xóa thành công user có id: ${id}`,
      deletedUser,
    };
  }
}
