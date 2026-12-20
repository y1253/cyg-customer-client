/** 0–100, full when there is no allowance at all. */
export const percent = (used: number, limit: number) => (limit > 0 ? Math.min(100, (used / limit) * 100) : 100)

/** The bar's colour: brand, amber from the warn percent, red at the limit. */
export const TONE = {
  ok: '',
  warn: '[&_[data-slot=progress-indicator]]:bg-amber-500',
  full: '[&_[data-slot=progress-indicator]]:bg-red-600',
} as const
