import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { userPublicSelect } from '../users/user.select';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';

// Mỗi post trả về kèm thông tin tác giả (user), KHÔNG có password
const postInclude = {
  user: { select: userPublicSelect },
} satisfies Prisma.PostInclude;

@Injectable()
export class PostsService {
  constructor(private readonly prisma: PrismaService) {}

  // GET /posts?userId=1 - lấy tất cả post (có thể lọc theo tác giả)
  async findAll(userId?: number) {
    return this.prisma.post.findMany({
      where: userId !== undefined ? { userId } : undefined,
      include: postInclude,
      orderBy: { createdAt: 'desc' },
    });
  }

  // GET /posts/:id
  async findOne(id: number) {
    const post = await this.prisma.post.findUnique({
      where: { id },
      include: postInclude,
    });

    if (!post) {
      throw new NotFoundException(`Không tìm thấy post với id: ${id}`);
    }
    return post;
  }

  // POST /posts - tác giả là user đang đăng nhập (lấy từ JWT)
  async create(userId: number, dto: CreatePostDto) {
    if (!dto?.title) {
      throw new BadRequestException('title là bắt buộc');
    }

    return this.prisma.post.create({
      data: {
        title: dto.title,
        content: dto.content,
        user: { connect: { id: userId } }, // nối post với tác giả (1-n)
      },
      include: postInclude,
    });
  }

  // PUT /posts/:id - chỉ tác giả được sửa
  async update(id: number, userId: number, dto: UpdatePostDto) {
    await this.ensureOwner(id, userId);

    return this.prisma.post.update({
      where: { id },
      data: {
        ...(dto?.title !== undefined && { title: dto.title }),
        ...(dto?.content !== undefined && { content: dto.content }),
      },
      include: postInclude,
    });
  }

  // DELETE /posts/:id - chỉ tác giả được xóa
  async remove(id: number, userId: number) {
    await this.ensureOwner(id, userId);
    await this.prisma.post.delete({ where: { id } });
    return { message: `Đã xóa thành công post có id: ${id}` };
  }

  // 404 nếu post không tồn tại, 403 nếu không phải tác giả
  private async ensureOwner(postId: number, userId: number): Promise<void> {
    const post = await this.prisma.post.findUnique({
      where: { id: postId },
      select: { userId: true },
    });

    if (!post) {
      throw new NotFoundException(`Không tìm thấy post với id: ${postId}`);
    }
    if (post.userId !== userId) {
      throw new ForbiddenException('Bạn không phải tác giả của bài viết này');
    }
  }
}
