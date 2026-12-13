import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModule, JwtModuleOptions } from '@nestjs/jwt';
import { UsersModule } from '../users/users.module';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

type JwtExpiresIn = NonNullable<
  NonNullable<JwtModuleOptions['signOptions']>['expiresIn']
>;

@Module({
  imports: [
    UsersModule,
    // Đọc JWT_SECRET / JWT_EXPIRES_IN từ .env thông qua ConfigService
    JwtModule.registerAsync({
      global: true, // để AuthMiddleware (đăng ký ở AppModule) inject được JwtService
      inject: [ConfigService],
      useFactory: (config: ConfigService): JwtModuleOptions => ({
        secret: config.getOrThrow<string>('JWT_SECRET'),
        signOptions: {
          // Ví dụ: "1h", "7d", "30m" (kiểu StringValue của thư viện ms)
          expiresIn: config.get<JwtExpiresIn>('JWT_EXPIRES_IN', '1h'),
        },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService],
})
export class AuthModule {}
