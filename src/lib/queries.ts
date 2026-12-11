import type { CategoryNode } from './categories';
import type { Product } from './products';

interface ApiResult<T> {
  data?: T;
  error?: string;
}

async function fetchData<T>(url: string): Promise<T> {
  const response = await fetch(url);
  const result: ApiResult<T> = await response.json();

  if (!response.ok || result.data === undefined) {
    throw new Error(result.error ?? '資料載入失敗，請稍後再試。');
  }

  return result.data;
}

export const queryKeys = {
  categories: ['categories'] as const,
  productsByCategory: (categoryId: string) => ['products', 'category', categoryId] as const,
  product: (productId: string) => ['products', 'item', productId] as const,
};

export function fetchCategories() {
  return fetchData<CategoryNode[]>('/api/categories');
}

export function fetchProductsByCategory(categoryId: string) {
  return fetchData<Product[]>(`/api/products?categoryId=${encodeURIComponent(categoryId)}`);
}

export type ProductDetail = Product & { categoryId: string };

export function fetchProduct(productId: string) {
  return fetchData<ProductDetail>(`/api/products/${encodeURIComponent(productId)}`);
}
