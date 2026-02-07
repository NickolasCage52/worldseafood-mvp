import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { AuthService, AuthPayload } from '../auth.service';
import { User } from '../../../database/entities/user.entity';
import { Customer } from '../../../database/entities/customer.entity';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(
    private readonly configService: ConfigService,
    private readonly authService: AuthService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('JWT_SECRET', 'change-me-in-production'),
    });
  }

  async validate(payload: AuthPayload): Promise<{ user: User | Customer; type: 'customer' | 'manager' }> {
    const user = await this.authService.validateJwtPayload(payload);
    if (!user) throw new UnauthorizedException();
    return { user, type: payload.type };
  }
}
