import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { ProductsService, ProductListQuery } from './products.service';
import { ProductType } from '../../database/entities/product.entity';

@Controller('api/client/products')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('customer')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get()
  async list(
    @Query('category') category?: string,
    @Query('type') type?: ProductType,
    @Query('inStock') inStock?: string,
    @Query('search') search?: string,
    @Query('minPrice') minPrice?: string,
    @Query('maxPrice') maxPrice?: string,
    @Query('sort') sort?: 'name' | 'price' | 'updated',
    @Query('order') order?: 'asc' | 'desc',
    @Query('limit') limit?: string,
    @Query('offset') offset?: string,
  ) {
    const listQuery: ProductListQuery = {
      category,
      type: type as ProductType | undefined,
      inStock: inStock === 'true',
      search,
      minPrice: minPrice != null ? Number(minPrice) : undefined,
      maxPrice: maxPrice != null ? Number(maxPrice) : undefined,
      sort,
      order,
      limit: limit != null ? Number(limit) : undefined,
      offset: offset != null ? Number(offset) : undefined,
    };
    return this.productsService.findAll(listQuery);
  }

  @Get('categories')
  async categories() {
    return this.productsService.getCategories();
  }

  @Get(':id')
  async one(@Param('id') id: string) {
    return this.productsService.findOne(id);
  }
}
