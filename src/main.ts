import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';
import { setupSwagger } from './config/swagger.config';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);
  const port = configService.get<number>('PORT', 3000);
  const nodeEnv = configService.get<string>('NODE_ENV', 'development');

  // Chỉ bật Swagger ở môi trường khác production (tránh lộ tài liệu API nội bộ)
  if (nodeEnv !== 'production') {
    setupSwagger(app);
  }

  await app.listen(port);
  console.log(`Application is running on: http://localhost:${port}`);
  if (nodeEnv !== 'production') {
    console.log(`Swagger documentation: http://localhost:${port}/api`);
  }
}
void bootstrap();
