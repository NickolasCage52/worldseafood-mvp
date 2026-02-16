import { Test, TestingModule } from '@nestjs/testing';
import { CatalogService } from './catalog.service';
import { CATALOG_PROVIDER } from '../constants';
import type { CatalogData, CatalogProduct } from './catalog.types';

describe('CatalogService', () => {
  let service: CatalogService;
  const mockProducts: CatalogProduct[] = [
    { id: '1', name: 'Сибас охлажденный', categoryId: 'c1', unit: 'kg', retailPriceRub: 500 },
    { id: '2', name: 'Лосось атлантический', categoryId: 'c1', unit: 'kg', retailPriceRub: 600 },
    { id: '3', name: 'Сибас дикий', categoryId: 'c1', unit: 'kg' },
  ];
  const mockCatalog: CatalogData = {
    categories: [{ id: 'c1', name: 'Рыба' }],
    products: mockProducts,
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CatalogService,
        {
          provide: CATALOG_PROVIDER,
          useValue: { getCatalog: () => Promise.resolve(mockCatalog) },
        },
      ],
    }).compile();
    service = module.get(CatalogService);
  });

  it('searchProducts finds by substring', async () => {
    const result = await service.searchProducts('сибас');
    expect(result.length).toBeGreaterThanOrEqual(1);
    expect(result.map((p) => p.name)).toContain('Сибас охлажденный');
  });

  it('searchProducts returns max 5', async () => {
    const result = await service.searchProducts('а', 2);
    expect(result.length).toBeLessThanOrEqual(2);
  });

  it('searchProducts empty query returns []', async () => {
    const result = await service.searchProducts('  ');
    expect(result).toEqual([]);
  });
});
