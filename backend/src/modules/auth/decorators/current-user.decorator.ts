import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { User } from '../../../database/entities/user.entity';
import { Customer } from '../../../database/entities/customer.entity';

export const CurrentUser = createParamDecorator(
  (data: unknown, ctx: ExecutionContext): User | Customer => {
    const req = ctx.switchToHttp().getRequest();
    return req.user?.user ?? req.user;
  },
);
