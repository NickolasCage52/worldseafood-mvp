import { CatalogData } from './catalog.types';

export interface ICatalogProvider {
  getCatalog(): Promise<CatalogData>;
}
