import { Trans, useTranslation } from 'react-i18next'
import { type Attachment } from '@/api/attachments'
import { fmtDay, fmtPhone } from '@/lib/attachment-labels'
import { money } from '@/lib/money'

/** What the AI read, in a few lines: vendor, date, total, the items, a transcript. */
export function ReadingSummary({ a }: { a: Attachment }) {
  const { t } = useTranslation('ledger')
  const r = a.reading
  const texted = a.message && (
    <p className="rounded-2xl rounded-bl-sm bg-brand/10 px-3 py-2 text-sm text-[#0B1C2C]">
      <span className="mb-0.5 block text-[11px] font-medium text-brand">
        {t('reading.textFrom', { phone: fmtPhone(a.sourcePhone) })}
      </span>
      {a.message}
    </p>
  )
  if (!r) return texted || null
  const facts = [
    r.vendor ?? r.payee,
    r.date && fmtDay(r.date),
    a.total != null && money(a.total),
    r.tax != null && t('reading.tax', { amount: money(r.tax) }),
    r.checkNumber && t('reading.cheque', { number: r.checkNumber }),
  ].filter(Boolean)
  return (
    <div className="flex flex-col gap-2 text-sm">
      {texted}
      {r.summary && <p className="text-[#0B1C2C]">{r.summary}</p>}
      {facts.length > 0 && <p className="font-medium text-[#0B1C2C]">{facts.join(' · ')}</p>}
      {r.kind === 'CHECK' && r.payee && (
        <p className="text-muted-foreground">
          <Trans
            t={t}
            i18nKey="reading.payTo"
            values={{ payee: r.payee }}
            components={{ b: <span className="font-medium text-[#0B1C2C]" /> }}
          />
          {r.category && <> · {t('reading.assumedCategory', { category: r.category })}</>}
        </p>
      )}
      {r.memo && <p className="text-muted-foreground">{t('reading.memo', { memo: r.memo })}</p>}
      {r.items.length > 0 && (
        <ul className="divide-y rounded-lg bg-muted/40 px-3 text-xs">
          {r.items.map((i, n) => (
            <li key={n} className="flex justify-between gap-3 py-1.5">
              <span className="truncate">{i.name}</span>
              <span className="shrink-0 tabular-nums">{money(i.amount)}</span>
            </li>
          ))}
        </ul>
      )}
      {r.transcript && <p className="rounded-lg bg-muted/40 px-3 py-2 text-xs text-muted-foreground italic">{t('columnsDialog.quoted', { value: r.transcript })}</p>}
    </div>
  )
}
