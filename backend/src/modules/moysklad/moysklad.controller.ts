import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { MoyskladService } from './moysklad.service';

@Controller('api/manager/moysklad')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('manager')
export class MoyskladController {
  constructor(private readonly moysklad: MoyskladService) {}

  @Post('send-order')
  async sendOrder(@Body() body: { orderId: string }) {
    return this.moysklad.createDemandFromOrder(body.orderId);
  }
}
