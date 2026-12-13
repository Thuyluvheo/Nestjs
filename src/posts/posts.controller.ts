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
} from '@nestjs/common';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { JwtPayload } from '../common/types/jwt-payload.type';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { PostsService } from './posts.service';

// Quan hệ 1-n: 1 user có nhiều post. Tác giả (userId) lấy từ JWT.
@Controller('posts')
export class PostsController {
  constructor(private readonly postsService: PostsService) {}

  // GET /posts hoặc GET /posts?userId=1
  @Get()
  getAllPosts(
    @Query('userId', new ParseIntPipe({ optional: true })) userId?: number,
  ) {
    return this.postsService.findAll(userId);
  }

  // GET /posts/:id
  @Get(':id')
  getPostById(@Param('id', ParseIntPipe) id: number) {
    return this.postsService.findOne(id);
  }

  // POST /posts
  @Post()
  createPost(@CurrentUser() user: JwtPayload, @Body() dto: CreatePostDto) {
    return this.postsService.create(user.sub, dto);
  }

  // PUT /posts/:id
  @Put(':id')
  updatePost(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: JwtPayload,
    @Body() dto: UpdatePostDto,
  ) {
    return this.postsService.update(id, user.sub, dto);
  }

  // DELETE /posts/:id
  @Delete(':id')
  deletePost(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.postsService.remove(id, user.sub);
  }
}
