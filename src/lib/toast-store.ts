import { create } from 'zustand';

export interface ToastAction {
  href: string;
  label: string;
}

interface ToastState {
  message: string | null;
  action: ToastAction | null;
  /** 每次 show 都會變，讓 Toaster 重新計時 */
  id: number;
  show: (message: string, action?: ToastAction) => void;
  hide: () => void;
}

export const useToast = create<ToastState>()((set) => ({
  message: null,
  action: null,
  id: 0,
  show: (message, action) => set((s) => ({ message, action: action ?? null, id: s.id + 1 })),
  hide: () => set({ message: null, action: null }),
}));
