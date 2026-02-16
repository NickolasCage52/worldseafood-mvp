import { readFile } from 'fs/promises';
import { join } from 'path';
import { CatalogData } from './catalog.types';
import { ICatalogProvider } from './catalog-provider.interface';

/**
 * Reads catalog from data/catalog.json (relative to backend root or cwd).
 */
export class StaticCatalogProvider implements ICatalogProvider {
  private path: string;

  constructor(dataDir = 'data') {
    this.path = join(process.cwd(), dataDir, 'catalog.json');
  }

  async getCatalog(): Promise<CatalogData> {
    const raw = await readFile(this.path, 'utf-8');
    const data = JSON.parse(raw) as CatalogData;
    if (!data.categories || !Array.isArray(data.products)) {
      throw new Error('Invalid catalog.json: expected categories and products arrays');
    }
    return data;
  }
}
