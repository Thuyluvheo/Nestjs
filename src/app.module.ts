import {
  MiddlewareConsumer,
  Module,
  NestModule,
  RequestMethod,
} from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { AuthMiddleware } from './common/middleware/auth.middleware';
import { LoggerMiddleware } from './common/middleware/logger.middleware';
import { PostsController } from './posts/posts.controller';
import { PostsModule } from './posts/posts.module';
import { PrismaModule } from './prisma/prisma.module';
import { ProfilesController } from './profiles/profiles.controller';
import { ProfilesModule } from './profiles/profiles.module';
import { UsersController } from './users/users.controller';
import { UsersModule } from './users/users.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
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
    // 1. Log mọi request (cú pháp Express v5 / NestJS v11)
    consumer.apply(LoggerMiddleware).forRoutes('{*path}');

    // 2. Bảo vệ các route cần đăng nhập bằng JWT.
    //    /auth/register, /auth/login, GET / và GET /hello vẫn public.
    consumer
      .apply(AuthMiddleware)
      .forRoutes(
        UsersController,
        ProfilesController,
        PostsController,
        { path: 'auth/me', method: RequestMethod.GET },
      );
  }
}
