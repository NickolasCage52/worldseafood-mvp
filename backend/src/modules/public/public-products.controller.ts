import { Controller, Get, Headers, UnauthorizedException } from '@nestjs/common';
import { PublicProductsService } from './public-products.service';

@Controller('public')
export class PublicProductsController {
  constructor(private readonly service: PublicProductsService) {}

  @Get('products')
  async products(
    @Headers('x-api-key') apiKey?: string,
  ) {
    const expectedKey = process.env.PUBLIC_API_KEY;
    if (expectedKey && apiKey !== expectedKey) {
      throw new UnauthorizedException('Invalid or missing API key');
    }
    return this.service.getProductsWithStock(apiKey);
  }
}
