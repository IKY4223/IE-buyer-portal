import type { OrderItem } from '../types/order';

export function formatRublesFromKopecks(kopecks: number): string {
  const rubles = kopecks / 100;
  const hasKopecks = kopecks % 100 !== 0;

  return `${new Intl.NumberFormat('ru-RU', {
    minimumFractionDigits: hasKopecks ? 2 : 0,
    maximumFractionDigits: hasKopecks ? 2 : 0,
  }).format(rubles)} ₽`;
}

export interface OrderSummary {
  totalCount: number;
  matchedCount: number;
  pendingCount: number;
  totalKopecks: number;
  shippingWindows: string[];
}

export function calculateOrderSummary(items: readonly OrderItem[]): OrderSummary {
  let matchedCount = 0;
  let pendingCount = 0;
  let totalKopecks = 0;
  const etaSet = new Set<string>();

  for (const item of items) {
    if (item.status === 'matched') {
      matchedCount += 1;
      totalKopecks += item.lineTotalKopecks ?? 0;
      if (item.shippingEta) {
        etaSet.add(item.shippingEta);
      }
    } else {
      pendingCount += 1;
    }
  }

  return {
    totalCount: items.length,
    matchedCount,
    pendingCount,
    totalKopecks,
    shippingWindows: Array.from(etaSet),
  };
}