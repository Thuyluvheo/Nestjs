import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { Role } from '@prisma/client';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import type { JwtPayload } from '../common/types/jwt-payload.type';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { PostsService } from './posts.service';

// Quan hệ 1-n: 1 user có nhiều post. Tác giả (userId) lấy từ JWT.
// Thứ tự Guard: JwtAuthGuard chạy trước (xác thực + gắn req.user), rồi mới tới RolesGuard (kiểm tra role).
@Controller('posts')
@UseGuards(JwtAuthGuard, RolesGuard)
export class PostsController {
  constructor(private readonly postsService: PostsService) {}

  // GET /posts hoặc GET /posts?userId=1 - user và admin đều đọc được
  @Get()
  @Roles(Role.user, Role.admin)
  getAllPosts(
    @Query('userId', new ParseIntPipe({ optional: true })) userId?: number,
  ) {
    return this.postsService.findAll(userId);
  }

  // GET /posts/:id - user và admin đều đọc được
  @Get(':id')
  @Roles(Role.user, Role.admin)
  getPostById(@Param('id', ParseIntPipe) id: number) {
    return this.postsService.findOne(id);
  }

  // POST /posts - user và admin đều tạo được bài viết
  @Post()
  @Roles(Role.user, Role.admin)
  createPost(@CurrentUser() user: JwtPayload, @Body() dto: CreatePostDto) {
    return this.postsService.create(user.sub, dto);
  }

  // PUT /posts/:id - chỉ admin được chỉnh sửa bài viết
  @Put(':id')
  @Roles(Role.admin)
  updatePost(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdatePostDto,
  ) {
    return this.postsService.update(id, dto);
  }

  // DELETE /posts/:id - chỉ admin được xóa bài viết
  @Delete(':id')
  @Roles(Role.admin)
  deletePost(@Param('id', ParseIntPipe) id: number) {
    return this.postsService.remove(id);
  }
}
