import { useTranslation } from 'react-i18next'
import { TAX_KIND_LABEL, type TaxKind } from '@/api/bookkeeping/tax'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import type { RateForm } from './types'

/** "In [5] [%|$]" — a blank value = that side is off. */
export function RateField({
  kind,
  rate,
  onChange,
}: {
  kind: TaxKind
  rate: RateForm
  onChange: (patch: Partial<RateForm>) => void
}) {
  const { t } = useTranslation(['names', 'common'])
  const label = TAX_KIND_LABEL[kind]
  return (
    <div className="flex items-center gap-2">
      <span
        className="min-w-8 shrink-0 text-sm font-medium"
        title={kind === 'SALES' ? t('agencyDialog.moneyIn') : t('agencyDialog.moneyOut')}
      >
        {label}
      </span>
      <div className="relative min-w-0 flex-1">
        {rate.mode === 'FIXED' && (
          <span className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-sm text-muted-foreground">
            $
          </span>
        )}
        <Input
          inputMode="decimal"
          value={rate.value}
          onChange={(e) => onChange({ value: e.target.value })}
          placeholder={rate.mode === 'FIXED' ? '2.00' : '5'}
          className={cn('bg-white', rate.mode === 'FIXED' ? 'pl-6' : 'pr-7')}
          aria-label={t(rate.mode === 'FIXED' ? 'agencyDialog.amountAria' : 'agencyDialog.rateAria', { side: label })}
        />
        {rate.mode === 'PERCENT' && (
          <span className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-sm text-muted-foreground">
            %
          </span>
        )}
      </div>
      <div
        role="group"
        aria-label={t('agencyDialog.modeAria', { side: label })}
        className="flex shrink-0 rounded-md bg-white p-0.5 ring-1 ring-black/10"
      >
        {(['PERCENT', 'FIXED'] as const).map((mode) => (
          <button
            key={mode}
            type="button"
            onClick={() => onChange({ mode })}
            className={cn(
              'rounded px-2 py-0.5 text-xs font-medium transition-colors',
              rate.mode === mode ? 'bg-brand text-white' : 'text-muted-foreground hover:bg-muted',
            )}
          >
            {mode === 'PERCENT' ? '%' : '$'}
          </button>
        ))}
      </div>
    </div>
  )
}
