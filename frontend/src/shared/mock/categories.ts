export interface Category {
  id: string;
  name: string;
  slug: string;
  image?: string;
  productCount: number;
}

/** Section order for CategorySectionList (excludes "Все" which is not a section) */
export const SECTION_ORDER = ['ustricy', 'ryba', 'rakobraznye', 'mollyuski', 'morskie-ezhi', 'ikra'] as const;

/** MVP categories for WorldSeaFood storefront */
export const categories: Category[] = [
  { id: '', name: 'Все', slug: 'all', productCount: 20 },
  { id: 'ustricy', name: 'Устрицы и двустворчатые', slug: 'ustricy', productCount: 3 },
  { id: 'ryba', name: 'Рыба', slug: 'ryba', productCount: 7 },
  { id: 'rakobraznye', name: 'Ракообразные', slug: 'rakobraznye', productCount: 4 },
  { id: 'mollyuski', name: 'Моллюски', slug: 'mollyuski', productCount: 4 },
  { id: 'morskie-ezhi', name: 'Морские ежи', slug: 'morskie-ezhi', productCount: 2 },
  { id: 'ikra', name: 'Икра / Деликатесы', slug: 'ikra', productCount: 0 },
];

export const CATEGORY_IDS = categories.map((c) => c.id).filter(Boolean);
