import { Body, Controller, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Customer } from '../../database/entities/customer.entity';
import { OrdersService, CreateOrderDto } from './orders.service';

@Controller('api/client/orders')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('customer')
export class OrdersClientController {
  constructor(private readonly ordersService: OrdersService) {}

  @Get('cart')
  async getCart(@CurrentUser() user: Customer) {
    return this.ordersService.getCartDraft(user.id);
  }

  @Post('cart')
  async saveCart(
    @CurrentUser() user: Customer,
    @Body() body: { items: Array<{ productId: string; quantity: number; comment?: string }> },
  ) {
    return this.ordersService.saveCartDraft(user.id, body.items);
  }

  @Post()
  async create(@CurrentUser() user: Customer, @Body() body: CreateOrderDto) {
    return this.ordersService.createOrder(user, body);
  }

  @Get()
  async list(
    @CurrentUser() user: Customer,
    @Query('limit') limit?: string,
    @Query('offset') offset?: string,
  ) {
    return this.ordersService.listByCustomer(
      user.id,
      limit ? parseInt(limit, 10) : 50,
      offset ? parseInt(offset, 10) : 0,
    );
  }

  @Get(':id')
  async one(@CurrentUser() user: Customer, @Param('id') id: string) {
    return this.ordersService.findOne(id, user.id, 'customer');
  }
}
