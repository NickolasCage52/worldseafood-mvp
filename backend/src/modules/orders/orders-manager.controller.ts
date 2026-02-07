import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from '../../database/entities/user.entity';
import { OrdersService, UpdateOrderStatusDto } from './orders.service';
import { OrderRequestStatus } from '../../database/entities/order-request.entity';

@Controller('api/manager/orders')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('manager')
export class OrdersManagerController {
  constructor(private readonly ordersService: OrdersService) {}

  @Get()
  async list(
    @Query('status') status?: OrderRequestStatus,
    @Query('limit') limit?: string,
    @Query('offset') offset?: string,
  ) {
    return this.ordersService.listForManager({
      status: status as OrderRequestStatus | undefined,
      limit: limit ? parseInt(limit, 10) : undefined,
      offset: offset ? parseInt(offset, 10) : undefined,
    });
  }

  @Get(':id')
  async one(@CurrentUser() user: User, @Param('id') id: string) {
    return this.ordersService.findOne(id, user.id, 'manager');
  }

  @Patch(':id/status')
  async updateStatus(
    @CurrentUser() user: User,
    @Param('id') id: string,
    @Body() body: UpdateOrderStatusDto,
  ) {
    return this.ordersService.updateStatus(id, user, body);
  }

  @Patch(':id/items')
  async updateItems(
    @Param('id') id: string,
    @Body() body: { items: Array<{ productId: string; quantity: number; comment?: string }> },
  ) {
    return this.ordersService.updateItems(id, body.items);
  }

  @Post(':id/comments')
  async addComment(
    @CurrentUser() user: User,
    @Param('id') id: string,
    @Body() body: { body: string },
  ) {
    return this.ordersService.addComment(id, user.id, 'manager', body.body);
  }
}
