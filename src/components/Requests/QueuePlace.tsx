import { ListOrdered } from 'lucide-react'
import { useTranslation } from 'react-i18next'

/**
 * 2026-12-13: "You're #3 in line" — their own place only (never how many are in line), with
 * how the line moves said in words, not hidden in a tooltip.
 */
export function QueuePlace({ position }: { position: number }) {
  const { t } = useTranslation('dashboard')
  return (
    <div className="mt-3 flex items-start gap-3 rounded-xl bg-brand/5 px-3.5 py-3 ring-1 ring-brand/15">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand/10 text-brand">
        <ListOrdered className="size-4" />
      </span>
      <div className="min-w-0">
        <p className="text-sm font-semibold text-[#0B1C2C]">
          {position === 1 ? (
            t('requests.queue.next')
          ) : (
            <>
              {t('requests.queue.before')}
              <span className="text-brand tabular-nums">#{position}</span>
              {t('requests.queue.after')}
            </>
          )}
        </p>
        <p className="mt-0.5 text-xs text-muted-foreground">{t('requests.queue.text')}</p>
      </div>
    </div>
  )
}
