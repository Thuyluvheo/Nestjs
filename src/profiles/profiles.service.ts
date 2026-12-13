import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { userPublicSelect } from '../users/user.select';
import { CreateProfileDto } from './dto/create-profile.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';

// Khi trả về Profile, kèm thông tin user (không có password)
const profileInclude = {
  user: { select: userPublicSelect },
} satisfies Prisma.ProfileInclude;

@Injectable()
export class ProfilesService {
  constructor(private readonly prisma: PrismaService) {}

  // GET /profiles/user/:userId và GET /profiles/me
  async findByUserId(userId: number) {
    // userId là @unique nên dùng được findUnique
    const profile = await this.prisma.profile.findUnique({
      where: { userId },
      include: profileInclude,
    });

    if (!profile) {
      throw new NotFoundException(`User có id ${userId} chưa có profile`);
    }
    return profile;
  }

  // POST /profiles - tạo profile cho user đang đăng nhập
  async create(userId: number, dto: CreateProfileDto) {
    const conflictMessage =
      'User đã có profile, hãy dùng PUT /profiles/me để cập nhật';

    // Quan hệ 1-1: kiểm tra trước để trả lỗi 409 rõ ràng
    const existing = await this.prisma.profile.findUnique({
      where: { userId },
    });
    if (existing) {
      throw new ConflictException(conflictMessage);
    }

    try {
      return await this.prisma.profile.create({
        data: {
          bio: dto?.bio,
          avatar: dto?.avatar,
          userId, // gán khóa ngoại trực tiếp
        },
        include: profileInclude,
      });
    } catch (error) {
      // P2002: vi phạm @unique trên userId (2 request tạo profile cùng lúc)
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(conflictMessage);
      }
      throw error;
    }
  }

  // PUT /profiles/me
  async update(userId: number, dto: UpdateProfileDto) {
    await this.findByUserId(userId); // 404 nếu chưa có profile

    return this.prisma.profile.update({
      where: { userId },
      data: {
        ...(dto?.bio !== undefined && { bio: dto.bio }),
        ...(dto?.avatar !== undefined && { avatar: dto.avatar }),
      },
      include: profileInclude,
    });
  }

  // DELETE /profiles/me
  async remove(userId: number) {
    await this.findByUserId(userId);
    await this.prisma.profile.delete({ where: { userId } });
    return { message: `Đã xóa profile của user có id: ${userId}` };
  }
}
