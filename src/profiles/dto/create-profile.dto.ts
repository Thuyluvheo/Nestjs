import { ApiPropertyOptional } from '@nestjs/swagger';

export class CreateProfileDto {
  @ApiPropertyOptional({
    description: 'Giới thiệu ngắn về bản thân',
    example: 'Backend Intern học NestJS & Prisma',
  })
  bio?: string;

  @ApiPropertyOptional({
    description: 'Đường dẫn ảnh đại diện (URL)',
    example: 'https://example.com/avatars/an.png',
  })
  avatar?: string;
}
