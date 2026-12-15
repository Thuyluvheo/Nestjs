import { ApiProperty } from '@nestjs/swagger';

export class LoginDto {
  @ApiProperty({
    description: 'Email đã đăng ký',
    example: 'an@test.com',
  })
  email: string;

  @ApiProperty({
    description: 'Mật khẩu tài khoản',
    example: '123456',
  })
  password: string;
}
