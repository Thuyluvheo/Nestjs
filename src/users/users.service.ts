import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import type { User } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { PublicUser, userPublicSelect } from './user.select';

// Số vòng "salt" của bcrypt: càng cao càng an toàn nhưng càng chậm (10 là mức phổ biến)
const SALT_ROUNDS = 10;

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  // 1. Lấy tất cả user (GET /users) - kèm profile & số lượng bài viết
  async findAll() {
    return this.prisma.user.findMany({
      select: {
        ...userPublicSelect,
        profile: true, // 1-1
        _count: { select: { posts: true } }, // 1-n: chỉ đếm số post
      },
      orderBy: { id: 'asc' },
    });
  }

  // 2. Lấy 1 user theo ID (GET /users/:id) - kèm profile & danh sách posts
  async findOne(id: number) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        ...userPublicSelect,
        profile: true, // 1-1: object hoặc null
        posts: { orderBy: { createdAt: 'desc' } }, // 1-n: mảng Post[]
      },
    });

    if (!user) {
      throw new NotFoundException(`Không tìm thấy user với id: ${id}`);
    }

    return user;
  }

  // Dùng nội bộ cho AuthService khi login (CẦN password đã hash để so sánh)
  async findByEmailWithPassword(email: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { email } });
  }

  // 3. Tạo mới user (POST /users và POST /auth/register đều dùng hàm này)
  async create(createUserDto: CreateUserDto): Promise<PublicUser> {
    const { name, email, password } = createUserDto ?? {};
    if (!name || !email || !password) {
      throw new BadRequestException('name, email và password là bắt buộc');
    }
    if (password.length < 6) {
      throw new BadRequestException('password phải có ít nhất 6 ký tự');
    }

    // Hash mật khẩu trước khi lưu - KHÔNG BAO GIỜ lưu plain text
    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

    try {
      return await this.prisma.user.create({
        data: { name, email, password: hashedPassword },
        select: userPublicSelect, // trả về user KHÔNG có password
      });
    } catch (error) {
      this.handleUniqueEmailError(error, email);
    }
  }

  // 4. Cập nhật user theo ID (PUT /users/:id) - chỉ chính chủ được sửa
  async update(
    id: number,
    updateUserDto: UpdateUserDto,
    currentUserId: number,
  ): Promise<PublicUser> {
    await this.ensureExists(id);
    if (id !== currentUserId) {
      throw new ForbiddenException('Bạn chỉ được sửa thông tin của chính mình');
    }

    const { name, email, password } = updateUserDto ?? {};
    if (password !== undefined && password.length < 6) {
      throw new BadRequestException('password phải có ít nhất 6 ký tự');
    }

    try {
      return await this.prisma.user.update({
        where: { id },
        data: {
          ...(name !== undefined && { name }),
          ...(email !== undefined && { email }),
          ...(password !== undefined && {
            password: await bcrypt.hash(password, SALT_ROUNDS),
          }),
        },
        select: userPublicSelect,
      });
    } catch (error) {
      this.handleUniqueEmailError(error, email);
    }
  }

  // 5. Xóa user theo ID (DELETE /users/:id) - chỉ chính chủ được xóa
  // Nhờ onDelete: Cascade trong schema, Profile & Posts của user cũng bị xóa theo
  async remove(
    id: number,
    currentUserId: number,
  ): Promise<{ message: string; deletedUser: PublicUser }> {
    await this.ensureExists(id);
    if (id !== currentUserId) {
      throw new ForbiddenException('Bạn chỉ được xóa tài khoản của chính mình');
    }

    const deletedUser = await this.prisma.user.delete({
      where: { id },
      select: userPublicSelect,
    });

    return {
      message: `Đã xóa thành công user có id: ${id} (kèm profile và posts)`,
      deletedUser,
    };
  }

  // Kiểm tra user tồn tại (404 nếu không) - dùng chung cho Profiles/Posts
  async ensureExists(id: number): Promise<void> {
    const count = await this.prisma.user.count({ where: { id } });
    if (count === 0) {
      throw new NotFoundException(`Không tìm thấy user với id: ${id}`);
    }
  }

  // Bắt lỗi P2002 (vi phạm @unique trên email) => 409 Conflict
  private handleUniqueEmailError(error: unknown, email?: string): never {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002'
    ) {
      throw new ConflictException(`Email "${email}" đã tồn tại trong hệ thống`);
    }
    throw error;
  }
}
