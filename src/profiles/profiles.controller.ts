import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Put,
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
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { JwtPayload } from '../common/types/jwt-payload.type';
import { SWAGGER_AUTH_NAME } from '../config/swagger.config';
import { CreateProfileDto } from './dto/create-profile.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { ProfilesService } from './profiles.service';

// Quan hệ 1-1: mỗi user chỉ có 1 profile. userId lấy từ JWT, client không cần gửi.
@ApiTags('Profiles')
@ApiBearerAuth(SWAGGER_AUTH_NAME)
@Controller('profiles')
@UseGuards(JwtAuthGuard)
export class ProfilesController {
  constructor(private readonly profilesService: ProfilesService) {}

  // GET /profiles/me - xem profile của chính mình
  @Get('me')
  @ApiOperation({ summary: 'Xem profile của chính mình' })
  @ApiResponse({
    status: 200,
    description: 'Thông tin profile của user hiện tại',
  })
  @ApiResponse({ status: 401, description: 'Chưa đăng nhập' })
  @ApiResponse({ status: 404, description: 'User chưa tạo profile' })
  getMyProfile(@CurrentUser() user: JwtPayload) {
    return this.profilesService.findByUserId(user.sub);
  }

  // GET /profiles/user/:userId - xem profile của 1 user bất kỳ
  @Get('user/:userId')
  @ApiOperation({ summary: 'Xem profile của một user theo userId' })
  @ApiParam({
    name: 'userId',
    type: Number,
    example: 1,
    description: 'ID của user',
  })
  @ApiResponse({ status: 200, description: 'Thông tin profile' })
  @ApiResponse({ status: 400, description: 'userId không hợp lệ' })
  @ApiResponse({ status: 401, description: 'Chưa đăng nhập' })
  @ApiResponse({ status: 404, description: 'Không tìm thấy profile' })
  getProfileByUserId(@Param('userId', ParseIntPipe) userId: number) {
    return this.profilesService.findByUserId(userId);
  }

  // POST /profiles - tạo profile cho chính mình (409 nếu đã có)
  @Post()
  @ApiOperation({
    summary: 'Tạo profile cho chính mình (quan hệ 1-1)',
    description:
      'Mỗi user chỉ có tối đa 1 profile; gọi lại khi đã có sẽ trả về 409.',
  })
  @ApiResponse({ status: 201, description: 'Tạo profile thành công' })
  @ApiResponse({ status: 401, description: 'Chưa đăng nhập' })
  @ApiResponse({ status: 409, description: 'User đã có profile' })
  createProfile(
    @CurrentUser() user: JwtPayload,
    @Body() dto: CreateProfileDto,
  ) {
    return this.profilesService.create(user.sub, dto);
  }

  // PUT /profiles/me - cập nhật profile của chính mình
  @Put('me')
  @ApiOperation({ summary: 'Cập nhật profile của chính mình' })
  @ApiResponse({ status: 200, description: 'Cập nhật profile thành công' })
  @ApiResponse({ status: 401, description: 'Chưa đăng nhập' })
  @ApiResponse({ status: 404, description: 'User chưa có profile' })
  updateMyProfile(
    @CurrentUser() user: JwtPayload,
    @Body() dto: UpdateProfileDto,
  ) {
    return this.profilesService.update(user.sub, dto);
  }

  // DELETE /profiles/me - xóa profile của chính mình
  @Delete('me')
  @ApiOperation({ summary: 'Xóa profile của chính mình' })
  @ApiResponse({ status: 200, description: 'Xóa profile thành công' })
  @ApiResponse({ status: 401, description: 'Chưa đăng nhập' })
  @ApiResponse({ status: 404, description: 'User chưa có profile' })
  deleteMyProfile(@CurrentUser() user: JwtPayload) {
    return this.profilesService.remove(user.sub);
  }
}
