import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AppService } from './app.service';

@ApiTags('App')
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  @ApiOperation({ summary: 'Kiểm tra server đang hoạt động' })
  @ApiResponse({ status: 200, description: 'Trả về chuỗi "Hello World!"' })
  getHello(): string {
    return this.appService.getHello();
  }

  @Get('hello')
  @ApiOperation({ summary: 'Route chào mừng trả về JSON' })
  @ApiResponse({
    status: 200,
    description: 'Trả về JSON { "message": "Hello NestJS!" }',
  })
  getHelloMessage(): { message: string } {
    return this.appService.getHelloMessage();
  }
}
