import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreatePostDto {
  @ApiProperty({
    description: 'Tiêu đề bài viết',
    example: 'Hướng dẫn tích hợp Swagger trong NestJS',
  })
  title: string;

  @ApiPropertyOptional({
    description: 'Nội dung chi tiết của bài viết',
    example: 'Swagger giúp tự động sinh tài liệu OpenAPI trực quan tại /api.',
  })
  content?: string;
}
