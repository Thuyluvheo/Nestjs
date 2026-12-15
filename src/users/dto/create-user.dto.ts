import { ApiProperty } from '@nestjs/swagger';

export class CreateUserDto {
  @ApiProperty({
    description: 'Tên người dùng',
    example: 'Tran Thi Binh',
  })
  name: string;

  @ApiProperty({
    description: 'Email duy nhất của người dùng',
    example: 'binh@test.com',
  })
  email: string;

  @ApiProperty({
    description: 'Mật khẩu (tối thiểu 6 ký tự, sẽ được hash bằng bcrypt)',
    example: '123456',
    minLength: 6,
  })
  password: string;
}
