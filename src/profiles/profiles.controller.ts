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
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { JwtPayload } from '../common/types/jwt-payload.type';
import { CreateProfileDto } from './dto/create-profile.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { ProfilesService } from './profiles.service';

// Quan hệ 1-1: mỗi user chỉ có 1 profile. userId lấy từ JWT, client không cần gửi.
@Controller('profiles')
@UseGuards(JwtAuthGuard)
export class ProfilesController {
  constructor(private readonly profilesService: ProfilesService) {}

  // GET /profiles/me - xem profile của chính mình
  @Get('me')
  getMyProfile(@CurrentUser() user: JwtPayload) {
    return this.profilesService.findByUserId(user.sub);
  }

  // GET /profiles/user/:userId - xem profile của 1 user bất kỳ
  @Get('user/:userId')
  getProfileByUserId(@Param('userId', ParseIntPipe) userId: number) {
    return this.profilesService.findByUserId(userId);
  }

  // POST /profiles - tạo profile cho chính mình (409 nếu đã có)
  @Post()
  createProfile(
    @CurrentUser() user: JwtPayload,
    @Body() dto: CreateProfileDto,
  ) {
    return this.profilesService.create(user.sub, dto);
  }

  // PUT /profiles/me - cập nhật profile của chính mình
  @Put('me')
  updateMyProfile(
    @CurrentUser() user: JwtPayload,
    @Body() dto: UpdateProfileDto,
  ) {
    return this.profilesService.update(user.sub, dto);
  }

  // DELETE /profiles/me - xóa profile của chính mình
  @Delete('me')
  deleteMyProfile(@CurrentUser() user: JwtPayload) {
    return this.profilesService.remove(user.sub);
  }
}
