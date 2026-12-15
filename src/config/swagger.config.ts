import { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

export const SWAGGER_AUTH_NAME = 'access-token';

export function setupSwagger(app: INestApplication): void {
  const config = new DocumentBuilder()
    .setTitle('NestJS Intern API')
    .setDescription(
      'Tài liệu REST API cho dự án NestJS + PostgreSQL (Prisma) + Passport JWT + RBAC (Tuần 1–5).\n\n' +
        '**Hướng dẫn test API cần đăng nhập:**\n' +
        '1. Gọi `POST /auth/login` để lấy `access_token`.\n' +
        '2. Nhấn nút **Authorize** ở góc trên bên phải và dán `access_token` (không cần gõ chữ `Bearer`).\n' +
        '3. Nhấn **Authorize** → **Close** rồi gọi thử các API được bảo vệ.',
    )
    .setVersion('1.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'Authorization',
        description: 'Nhập JWT access_token lấy từ POST /auth/login',
        in: 'header',
      },
      SWAGGER_AUTH_NAME,
    )
    .build();

  const document = SwaggerModule.createDocument(app, config);

  SwaggerModule.setup('api', app, document, {
    swaggerOptions: {
      persistAuthorization: true,
    },
    customSiteTitle: 'NestJS Intern API - Swagger Docs',
  });
}
