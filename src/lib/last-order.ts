// 最近一筆訂單：只給結果頁顯示用。沒有資料庫，所以存在這次瀏覽的 sessionStorage；
// 瀏覽器禁止 sessionStorage 時改存在記憶體，剛下單的人仍然看得到結果。
import { useSyncExternalStore } from 'react';
import type { Order } from '@/lib/orders';

export const LAST_ORDER_KEY = 'mujing-last-order';

let memoryCopy: string | null = null;
const listeners = new Set<() => void>();

export function saveLastOrder(order: Order): void {
  memoryCopy = JSON.stringify(order);
  try {
    sessionStorage.setItem(LAST_ORDER_KEY, memoryCopy);
  } catch {
    // 無痕模式或被封鎖時寫不進去，記憶體裡的那份仍然可以用。
  }
  listeners.forEach((listener) => listener());
}

// 記憶體那份是這次載入後最新的一筆，優先使用；重新整理後才讀 sessionStorage。
function readSnapshot(): string | null {
  if (memoryCopy !== null) return memoryCopy;
  try {
    return sessionStorage.getItem(LAST_ORDER_KEY);
  } catch {
    return null;
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export type LastOrderState = { status: 'loading' } | { status: 'missing' } | { status: 'found'; order: Order };

export function useLastOrder(): LastOrderState {
  // 快照用字串，內容沒變時參考相同，React 不會一直重新渲染；伺服器端回傳 undefined 代表載入中。
  const raw = useSyncExternalStore(subscribe, readSnapshot, () => undefined);

  if (raw === undefined) return { status: 'loading' };
  if (raw === null) return { status: 'missing' };
  try {
    return { status: 'found', order: JSON.parse(raw) as Order };
  } catch {
    return { status: 'missing' };
  }
}
