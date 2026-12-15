export const PRODUCT_SORTS = ['recommended', 'price-asc', 'price-desc', 'rating'] as const;

export type ProductSort = (typeof PRODUCT_SORTS)[number];

export const DEFAULT_SORT: ProductSort = 'recommended';

export const SORT_LABELS: Record<ProductSort, string> = {
  recommended: '推薦排序',
  'price-asc': '價格：低到高',
  'price-desc': '價格：高到低',
  rating: '評分最高',
};
