import { Body, Controller, Patch, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Customer } from '../../database/entities/customer.entity';
import { CustomersService } from './customers.service';

@Controller('api/client/profile')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('customer')
export class CustomersController {
  constructor(private readonly customersService: CustomersService) {}

  @Patch()
  async updateProfile(
    @CurrentUser() user: Customer,
    @Body() body: { contactName?: string; contactPhone?: string; organizationName?: string; address?: string },
  ) {
    return this.customersService.updateProfile(user.id, body);
  }
}
