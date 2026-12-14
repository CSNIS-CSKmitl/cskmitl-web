import { writable } from "svelte/store";

export type ToastType = "success" | "error" | "info" | "warning";

export interface ToastItem {
  id: string;
  type: ToastType;
  message: string;
  duration: number;
}

const MAX_TOASTS = 5;
const DEFAULT_DURATIONS: Record<ToastType, number> = {
  success: 3500,
  info: 3500,
  warning: 4500,
  error: 5500,
};

export const toasts = writable<ToastItem[]>([]);
const timers = new Map<string, ReturnType<typeof setTimeout>>();

export function dismissToast(id: string): void {
  const timer = timers.get(id);
  if (timer) {
    clearTimeout(timer);
    timers.delete(id);
  }
  toasts.update((items) => items.filter((item) => item.id !== id));
}

export function addToast(
  type: ToastType,
  message: string,
  duration = DEFAULT_DURATIONS[type],
): string {
  const id = `toast_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  const item: ToastItem = { id, type, message, duration };

  toasts.update((items) => [...items.slice(-(MAX_TOASTS - 1)), item]);

  if (duration > 0 && typeof setTimeout === "function") {
    const timer = setTimeout(() => {
      timers.delete(id);
      dismissToast(id);
    }, duration);
    timers.set(id, timer);
  }

  return id;
}

export const toast = {
  success: (message: string, duration?: number) => addToast("success", message, duration),
  error: (message: string, duration?: number) => addToast("error", message, duration),
  info: (message: string, duration?: number) => addToast("info", message, duration),
  warning: (message: string, duration?: number) => addToast("warning", message, duration),
  dismiss: dismissToast,
};
