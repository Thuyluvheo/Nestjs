import { ApiProperty } from '@nestjs/swagger';

export class RegisterDto {
  @ApiProperty({
    description: 'Tên hiển thị của người dùng',
    example: 'Nguyen Van An',
  })
  name: string;

  @ApiProperty({
    description: 'Địa chỉ email duy nhất dùng để đăng nhập',
    example: 'an@test.com',
  })
  email: string;

  @ApiProperty({
    description: 'Mật khẩu đăng nhập (tối thiểu 6 ký tự)',
    example: '123456',
    minLength: 6,
  })
  password: string;
}
