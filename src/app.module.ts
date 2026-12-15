import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { EnvCheckMiddleware } from './common/middleware/env-check.middleware';
import { LoggerMiddleware } from './common/middleware/logger.middleware';
import { validateEnv } from './config/env.validation';
import { PostsModule } from './posts/posts.module';
import { PrismaModule } from './prisma/prisma.module';
import { ProfilesModule } from './profiles/profiles.module';
import { UsersModule } from './users/users.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validate: validateEnv,
    }),
    PrismaModule,
    UsersModule,
    ProfilesModule,
    PostsModule,
    AuthModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    // EnvCheckMiddleware kiểm tra biến môi trường quan trọng khi khởi động & trước mỗi request.
    // LoggerMiddleware ghi log mọi HTTP request.
    // Việc kiểm tra JWT từ Tuần 4 đã chuyển sang JwtAuthGuard (Passport).
    consumer
      .apply(EnvCheckMiddleware, LoggerMiddleware)
      .forRoutes('{*path}');
  }
}