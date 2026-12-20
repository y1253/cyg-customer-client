import { type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

/** Two buttons under a cell: which way to save the change. Esc / ✕ cancels. */
export function ScopeStrip({ children, onCancel }: { children: ReactNode; onCancel: () => void }) {
  const { t } = useTranslation(['ledger', 'common'])
  return (
    <span
      className="mt-1.5 flex flex-col gap-1 rounded-md bg-amber-50 p-1.5 text-[11px] font-normal text-amber-900 ring-1 ring-amber-600/20"
      onKeyDown={(e) => e.key === 'Escape' && onCancel()}
    >
      {children}
      <button type="button" onClick={onCancel} className="self-start text-muted-foreground hover:underline">
        {t('common:actions.cancel')}
      </button>
    </span>
  )
}
