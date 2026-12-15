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
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import type { JwtPayload } from '../common/types/jwt-payload.type';
import { SWAGGER_AUTH_NAME } from '../config/swagger.config';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { PostsService } from './posts.service';

// Quan hệ 1-n: 1 user có nhiều post. Tác giả (userId) lấy từ JWT.
// Thứ tự Guard: JwtAuthGuard chạy trước (xác thực + gắn req.user), rồi mới tới RolesGuard (kiểm tra role).
@ApiTags('Posts')
@ApiBearerAuth(SWAGGER_AUTH_NAME)
@Controller('posts')
@UseGuards(JwtAuthGuard, RolesGuard)
export class PostsController {
  constructor(private readonly postsService: PostsService) {}

  // GET /posts hoặc GET /posts?userId=1 - user và admin đều đọc được
  @Get()
  @Roles(Role.user, Role.admin)
  @ApiOperation({
    summary: 'Lấy danh sách bài viết (Role: user, admin)',
    description: 'Hỗ trợ lọc bài viết theo tác giả thông qua query `?userId=`.',
  })
  @ApiQuery({
    name: 'userId',
    required: false,
    type: Number,
    example: 1,
    description: 'Lọc bài viết theo ID tác giả (tùy chọn)',
  })
  @ApiResponse({ status: 200, description: 'Danh sách bài viết kèm tác giả' })
  @ApiResponse({ status: 401, description: 'Chưa đăng nhập' })
  getAllPosts(
    @Query('userId', new ParseIntPipe({ optional: true })) userId?: number,
  ) {
    return this.postsService.findAll(userId);
  }

  // GET /posts/:id - user và admin đều đọc được
  @Get(':id')
  @Roles(Role.user, Role.admin)
  @ApiOperation({ summary: 'Xem chi tiết một bài viết (Role: user, admin)' })
  @ApiParam({
    name: 'id',
    type: Number,
    example: 1,
    description: 'ID bài viết',
  })
  @ApiResponse({ status: 200, description: 'Chi tiết bài viết' })
  @ApiResponse({ status: 400, description: 'ID không phải số nguyên' })
  @ApiResponse({ status: 401, description: 'Chưa đăng nhập' })
  @ApiResponse({ status: 404, description: 'Không tìm thấy bài viết' })
  getPostById(@Param('id', ParseIntPipe) id: number) {
    return this.postsService.findOne(id);
  }

  // POST /posts - user và admin đều tạo được bài viết
  @Post()
  @Roles(Role.user, Role.admin)
  @ApiOperation({
    summary: 'Tạo bài viết mới (Role: user, admin)',
    description: 'Tác giả bài viết tự động lấy từ JWT (`req.user.sub`).',
  })
  @ApiResponse({ status: 201, description: 'Tạo bài viết thành công' })
  @ApiResponse({ status: 400, description: 'Thiếu tiêu đề bài viết' })
  @ApiResponse({ status: 401, description: 'Chưa đăng nhập' })
  createPost(@CurrentUser() user: JwtPayload, @Body() dto: CreatePostDto) {
    return this.postsService.create(user.sub, dto);
  }

  // PUT /posts/:id - chỉ admin được chỉnh sửa bài viết
  @Put(':id')
  @Roles(Role.admin)
  @ApiOperation({
    summary: 'Chỉnh sửa bài viết (Chỉ Role: admin)',
    description:
      'Yêu cầu tài khoản có quyền `admin`. Tài khoản `user` sẽ nhận 403 Forbidden.',
  })
  @ApiParam({
    name: 'id',
    type: Number,
    example: 1,
    description: 'ID bài viết',
  })
  @ApiResponse({ status: 200, description: 'Cập nhật bài viết thành công' })
  @ApiResponse({ status: 401, description: 'Chưa đăng nhập' })
  @ApiResponse({ status: 403, description: 'Thiếu quyền admin' })
  @ApiResponse({ status: 404, description: 'Không tìm thấy bài viết' })
  updatePost(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdatePostDto,
  ) {
    return this.postsService.update(id, dto);
  }

  // DELETE /posts/:id - chỉ admin được xóa bài viết
  @Delete(':id')
  @Roles(Role.admin)
  @ApiOperation({
    summary: 'Xóa bài viết (Chỉ Role: admin)',
    description:
      'Yêu cầu tài khoản có quyền `admin`. Tài khoản `user` sẽ nhận 403 Forbidden.',
  })
  @ApiParam({
    name: 'id',
    type: Number,
    example: 1,
    description: 'ID bài viết',
  })
  @ApiResponse({ status: 200, description: 'Xóa bài viết thành công' })
  @ApiResponse({ status: 401, description: 'Chưa đăng nhập' })
  @ApiResponse({ status: 403, description: 'Thiếu quyền admin' })
  @ApiResponse({ status: 404, description: 'Không tìm thấy bài viết' })
  deletePost(@Param('id', ParseIntPipe) id: number) {
    return this.postsService.remove(id);
  }
}
