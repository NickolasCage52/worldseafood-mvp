import { Body, Controller, Post, UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';

class LoginDto {
  initData: string;
}

@Controller('api/auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('telegram')
  async loginTelegram(@Body() dto: LoginDto) {
    if (!dto?.initData) throw new UnauthorizedException('initData required');
    return this.authService.loginTelegram(dto.initData);
  }
}
