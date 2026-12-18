import type { Coupon } from '@/lib/coupons';
import type { Order } from '@/lib/orders';
import type { Product } from '@/lib/products';
import type { CreateOrderInput } from '@/lib/schemas';
import type { ProductSort } from '@/lib/sort';

interface ApiResult<T> {
  data?: T;
  error?: string;
}

async function readData<T>(response: Response): Promise<T> {
  const result: ApiResult<T> = await response.json().catch(() => ({}));

  if (!response.ok || result.data === undefined) {
    throw new Error(result.error ?? '資料載入失敗，請稍後再試。');
  }

  return result.data;
}

const NETWORK_ERROR = '網路連線失敗，請檢查網路後再試一次。';

// fetch 本身失敗（斷線、伺服器沒回應）時，瀏覽器的錯誤訊息是英文，換成使用者看得懂的中文。
async function request(url: string, init?: RequestInit): Promise<Response> {
  try {
    return await fetch(url, init);
  } catch {
    throw new Error(NETWORK_ERROR);
  }
}

async function fetchData<T>(url: string): Promise<T> {
  return readData<T>(await request(url));
}

export async function postData<T>(url: string, body: unknown): Promise<T> {
  const response = await request(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  return readData<T>(response);
}

export const queryKeys = {
  products: (params: { q: string; sort: ProductSort }) => ['products', 'list', params] as const,
  // 先排序，收藏或購物車的順序不同時仍共用同一份快取。
  productsByIds: (ids: string[]) => ['products', 'ids', [...ids].sort()] as const,
  coupon: (code: string) => ['coupons', code] as const,
};

export function fetchProducts({ q, sort }: { q: string; sort: ProductSort }) {
  const params = new URLSearchParams({ sort });
  if (q) params.set('q', q);
  return fetchData<Product[]>(`/api/products?${params}`);
}

export function fetchProductsByIds(ids: string[]) {
  const params = new URLSearchParams({ ids: ids.join(',') });
  return fetchData<Product[]>(`/api/products?${params}`);
}

export function fetchCoupon(code: string) {
  return fetchData<Coupon>(`/api/coupons/${encodeURIComponent(code.trim())}`);
}

export function submitOrder(input: CreateOrderInput) {
  return postData<Order>('/api/orders', input);
}
