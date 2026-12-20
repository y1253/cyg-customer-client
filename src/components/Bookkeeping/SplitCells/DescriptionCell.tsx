import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { RotateCcw } from 'lucide-react'
import type { LedgerTransaction } from '@/api/bookkeeping/ledger'
import { Input } from '@/components/ui/input'
import { useSetMemo } from '@/hooks/splits/useSetMemo'
import { cn } from '@/lib/utils'
import { CellError } from './CellError'

/**
 * step11 part 6 (2026-11-29): a transaction's description, typed over in place — its own text
 * (QuickBooks' memo), else the bank's. The bank's text never changes (rules match it); "Back to
 * the bank's text" removes the customer's own. Enter / leaving the field saves, Escape cancels.
 */
export function DescriptionCell({ t }: { t: LedgerTransaction }) {
  const { t: tr } = useTranslation(['ledger', 'common'])
  const setMemo = useSetMemo()
  const shown = t.memo ?? t.description
  const [text, setText] = useState<string | null>(null)
  const commit = () => {
    if (text === null) return
    const value = text.trim()
    setText(null)
    if (value === shown.trim()) return
    setMemo.mutate({ id: t.id, memo: value })
  }
  return (
    <span className="flex w-full min-w-0 flex-col items-start gap-0.5">
      {text === null ? (
        <button
          type="button"
          onClick={() => setText(shown)}
          title={t.memo ? tr('cells.bankText', { text: t.description }) : tr('cells.descriptionTitle')}
          className={cn(
            'line-clamp-2 rounded px-0.5 text-left text-xs break-words [overflow-wrap:anywhere] hover:bg-slate-100 md:text-sm',
            t.memo && 'font-medium',
          )}
        >
          {shown}
        </button>
      ) : (
        <Input
          autoFocus
          value={text}
          maxLength={512}
          aria-label={tr('columns.description')}
          onChange={(e) => setText(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === 'Enter') (e.target as HTMLInputElement).blur()
            if (e.key === 'Escape') setText(null)
          }}
          className="h-7 px-1.5 text-xs"
        />
      )}
      {t.memo && text === null && (
        <button
          type="button"
          onClick={() => setMemo.mutate({ id: t.id, memo: '' })}
          disabled={setMemo.isPending}
          className="inline-flex items-center gap-1 px-0.5 text-[11px] text-muted-foreground hover:text-foreground"
        >
          <RotateCcw className="size-3" />
          {tr('cells.resetDescription')}
        </button>
      )}
      <CellError error={setMemo.error} />
    </span>
  )
}
