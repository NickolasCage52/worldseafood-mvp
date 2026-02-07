export type ProductType = 'live' | 'frozen' | 'chilled';
export type ProductUnit = 'kg' | 'pcs';
export type Availability = 'in_stock' | 'preorder';

export interface Product {
  id: string;
  name: string;
  slug: string;
  description?: string;
  categoryId: string;
  categoryName: string;
  type: ProductType;
  unit: ProductUnit;
  price: number;
  priceRub: number; // alias for display
  stock: number;
  image?: string;
  code?: string;
  weight?: string;
  country: string;
  sizeLabel?: string;
  availability: Availability;
  tags: string[];
}

/** Returns price per 100g for kg items (rounded) */
export function getPricePer100g(product: Product): number | null {
  if (product.unit !== 'kg') return null;
  return Math.round(product.price / 10);
}

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** 20 products for WorldSeaFood - fish, oysters, crab, roe, etc. */
export const products: Product[] = [
  { id: 'p1', name: 'Устрицы Fine de Claire №2', slug: 'ustricy-fine', categoryId: 'ustricy', categoryName: 'Устрицы', type: 'live', unit: 'pcs', price: 95, priceRub: 95, stock: 200, country: 'Франция', sizeLabel: '№2', availability: 'in_stock', tags: ['Охлажд.', 'Premium'], description: 'Французские устрицы с солоноватым вкусом.', weight: '60 г.', code: 'UST-001' },
  { id: 'p2', name: 'Устрицы Белон №3', slug: 'ustricy-belon', categoryId: 'ustricy', categoryName: 'Устрицы', type: 'live', unit: 'pcs', price: 120, priceRub: 120, stock: 150, country: 'Франция', sizeLabel: '№3', availability: 'in_stock', tags: ['Охлажд.', 'Premium', 'В наличии'], description: 'Крупные устрицы с насыщенным минеральным вкусом.', weight: '80 г.', code: 'UST-002' },
  { id: 'p3', name: 'Устрицы Жильярдо', slug: 'ustricy-gillard', categoryId: 'ustricy', categoryName: 'Устрицы', type: 'live', unit: 'pcs', price: 110, priceRub: 110, stock: 180, country: 'Франция', sizeLabel: '№2-3', availability: 'in_stock', tags: ['Охлажд.', 'В наличии'], description: 'Популярный сорт устриц с мягким сливочным вкусом.', weight: '70 г.', code: 'UST-003' },
  { id: 'p4', name: 'Лосось атлантический охлаждённый', slug: 'losos', categoryId: 'ryba', categoryName: 'Рыба', type: 'chilled', unit: 'kg', price: 890, priceRub: 890, stock: 120, country: 'Норвегия', sizeLabel: 'стейк', availability: 'in_stock', tags: ['Охлажд.', 'Норвегия', 'В наличии'], description: 'Свежий охлаждённый лосось. Подходит для суши и строганины.', code: 'LS-001' },
  { id: 'p5', name: 'Сёмга живая', slug: 'semga', categoryId: 'ryba', categoryName: 'Рыба', type: 'live', unit: 'kg', price: 1200, priceRub: 1200, stock: 25, country: 'Россия', availability: 'in_stock', tags: ['Живая', 'Россия', 'Premium'], description: 'Живая сёмга для свежего филе.', code: 'SM-003' },
  { id: 'p6', name: 'Треска филе замороженное', slug: 'treska', categoryId: 'ryba', categoryName: 'Рыба', type: 'frozen', unit: 'kg', price: 420, priceRub: 420, stock: 200, country: 'Исландия', availability: 'in_stock', tags: ['Заморож.', 'Исландия', 'В наличии'], description: 'Филе трески без костей. Универсальный продукт.', code: 'TR-004' },
  { id: 'p7', name: 'Дорадо охлаждённая', slug: 'dorado', categoryId: 'ryba', categoryName: 'Рыба', type: 'chilled', unit: 'kg', price: 720, priceRub: 720, stock: 40, country: 'Греция', availability: 'in_stock', tags: ['Охлажд.', 'Греция', 'В наличии'], description: 'Средиземноморская дорадо с плотным белым мясом.', code: 'DR-007' },
  { id: 'p8', name: 'Форель радужная живая', slug: 'forel', categoryId: 'ryba', categoryName: 'Рыба', type: 'live', unit: 'kg', price: 680, priceRub: 680, stock: 30, country: 'Россия', availability: 'in_stock', tags: ['Живая', 'Россия'], description: 'Живая форель для запекания и гриля.', code: 'FR-009' },
  { id: 'p9', name: 'Палтус стейк замороженный', slug: 'paltus', categoryId: 'ryba', categoryName: 'Рыба', type: 'frozen', unit: 'kg', price: 950, priceRub: 950, stock: 45, country: 'Норвегия', availability: 'in_stock', tags: ['Заморож.', 'Premium', 'В наличии'], description: 'Стейки палтуса. Нежное мясо.', code: 'PL-010' },
  { id: 'p10', name: 'Скумбрия охлаждённая', slug: 'skumbria', categoryId: 'ryba', categoryName: 'Рыба', type: 'chilled', unit: 'kg', price: 380, priceRub: 380, stock: 60, country: 'Россия', availability: 'in_stock', tags: ['Охлажд.', 'В наличии'], description: 'Жирная скумбрия для копчения и запекания.', code: 'SK-011' },
  { id: 'p11', name: 'Креветки тигровые замороженные', slug: 'krevetki', categoryId: 'rakobraznye', categoryName: 'Ракообразные', type: 'frozen', unit: 'kg', price: 650, priceRub: 650, stock: 80, country: 'Вьетнам', sizeLabel: '16/20', availability: 'in_stock', tags: ['Заморож.', 'Вьетнам', 'В наличии'], description: 'Крупные тигровые креветки. Отлично для гриля.', code: 'KR-002' },
  { id: 'p12', name: 'Креветки северные варено-мороженые', slug: 'krevetki-sev', categoryId: 'rakobraznye', categoryName: 'Ракообразные', type: 'frozen', unit: 'kg', price: 420, priceRub: 420, stock: 150, country: 'Россия', availability: 'in_stock', tags: ['Заморож.', 'Россия', 'В наличии'], description: 'Северные креветки. Удобны для салатов.', code: 'KR-012' },
  { id: 'p13', name: 'Краб снежный', slug: 'krab', categoryId: 'rakobraznye', categoryName: 'Ракообразные', type: 'frozen', unit: 'kg', price: 1850, priceRub: 1850, stock: 20, country: 'Россия', availability: 'preorder', tags: ['Заморож.', 'Россия', 'Premium', 'Под заказ'], description: 'Мясо краба снежного. Деликатес.', code: 'KRB-013' },
  { id: 'p14', name: 'Лангустины', slug: 'langustiny', categoryId: 'rakobraznye', categoryName: 'Ракообразные', type: 'frozen', unit: 'kg', price: 1200, priceRub: 1200, stock: 35, country: 'Испания', availability: 'in_stock', tags: ['Заморож.', 'Испания', 'Premium', 'В наличии'], description: 'Крупные лангустины для гриля и паэльи.', code: 'LNG-014' },
  { id: 'p15', name: 'Мидии в створках', slug: 'midii', categoryId: 'mollyuski', categoryName: 'Моллюски', type: 'frozen', unit: 'kg', price: 380, priceRub: 380, stock: 100, country: 'Чили', availability: 'in_stock', tags: ['Заморож.', 'Чили', 'В наличии'], description: 'Мидии в створках для супов и пасты.', code: 'MD-005' },
  { id: 'p16', name: 'Кальмар тушка замороженный', slug: 'kalmar', categoryId: 'mollyuski', categoryName: 'Моллюски', type: 'frozen', unit: 'kg', price: 480, priceRub: 480, stock: 90, country: 'Перу', availability: 'in_stock', tags: ['Заморож.', 'В наличии'], description: 'Тушки кальмара для жарки и фарширования.', code: 'KL-008' },
  { id: 'p17', name: 'Гребешок морской', slug: 'grebeshok', categoryId: 'mollyuski', categoryName: 'Моллюски', type: 'frozen', unit: 'kg', price: 2200, priceRub: 2200, stock: 15, country: 'Япония', availability: 'preorder', tags: ['Заморож.', 'Япония', 'Premium', 'Под заказ'], description: 'Крупные морские гребешки. Нежное мясо.', code: 'GRB-017' },
  { id: 'p18', name: 'Осьминог', slug: 'osminog', categoryId: 'mollyuski', categoryName: 'Моллюски', type: 'frozen', unit: 'kg', price: 750, priceRub: 750, stock: 40, country: 'Марокко', availability: 'in_stock', tags: ['Заморож.', 'В наличии'], description: 'Осьминог для запекания и салатов.', code: 'OSM-018' },
  { id: 'p19', name: 'Икра морского ежа', slug: 'ikra-ezha', categoryId: 'morskie-ezhi', categoryName: 'Морские ежи', type: 'chilled', unit: 'pcs', price: 850, priceRub: 850, stock: 30, country: 'Россия', availability: 'in_stock', tags: ['Охлажд.', 'Россия', 'Premium', 'В наличии'], description: 'Свежая икра морского ежа. Деликатес.', weight: '50 г.', code: 'IKR-019' },
  { id: 'p20', name: 'Морской ёж живой', slug: 'morskoi-ezh', categoryId: 'morskie-ezhi', categoryName: 'Морские ежи', type: 'live', unit: 'pcs', price: 180, priceRub: 180, stock: 80, country: 'Россия', availability: 'in_stock', tags: ['Живой', 'Россия', 'В наличии'], description: 'Живые морские ежи. Свежая икра.', weight: '100 г.', code: 'MEZ-020' },
];

export async function fetchProducts(options?: {
  categoryId?: string;
  type?: ProductType;
  search?: string;
  inStock?: boolean;
  sort?: 'name' | 'price';
  order?: 'asc' | 'desc';
}): Promise<{ items: Product[]; total: number }> {
  await delay(300 + Math.random() * 200);
  let list = [...products];
  if (options?.categoryId) list = list.filter((p) => p.categoryId === options.categoryId);
  if (options?.type) list = list.filter((p) => p.type === options.type);
  if (options?.search) {
    const q = options.search.toLowerCase();
    list = list.filter((p) => p.name.toLowerCase().includes(q) || (p.code?.toLowerCase().includes(q)));
  }
  if (options?.inStock) list = list.filter((p) => p.stock > 0);
  if (options?.sort) {
    list.sort((a, b) => {
      const o = options!.order === 'desc' ? -1 : 1;
      if (options!.sort === 'price') return (a.price - b.price) * o;
      return a.name.localeCompare(b.name) * o;
    });
  }
  return { items: list, total: list.length };
}

export async function fetchProductById(id: string): Promise<Product | null> {
  await delay(200 + Math.random() * 200);
  return products.find((p) => p.id === id) ?? null;
}
