import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ChevronDown } from 'lucide-react'
import { useSubNameTools } from '@/hooks/useSubNameTools'
import { cn } from '@/lib/utils'
import { SubNameSettings } from '../SubNameSettings'

/** step12 (2026-11-20): "Settings of “Walmart - Rent”" — the sub-name's own, folded like a name's. */
export function SubNameSection({ subNameId, name }: { subNameId: number; name: string }) {
  const { t } = useTranslation(['ledger', 'common'])
  const [open, setOpen] = useState(false)
  const tools = useSubNameTools(subNameId)
  return (
    <div className="flex flex-col rounded-lg ring-1 ring-black/10">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-[#0B1C2C] hover:bg-muted/40"
      >
        <ChevronDown className={cn('size-4 shrink-0 transition-transform', open && 'rotate-180')} />
        <span className="min-w-0 flex-1 truncate">{t('nameRule.settingsOf', { name: tools.sub?.name ?? name })}</span>
        <span className="hidden shrink-0 text-xs font-normal text-muted-foreground sm:inline">
          {t('nameRule.subSettingsHint')}
        </span>
      </button>
      {open && (
        <div className="flex flex-col gap-3 px-3 pt-1 pb-3">
          {tools.sub ? (
            <SubNameSettings
              key={tools.sub.id}
              sub={tools.sub}
              groups={tools.groups}
              parentGroup={tools.parentGroup}
              agencies={tools.agencies}
              parentAgencyIds={tools.parentAgencyIds}
              inline
            />
          ) : (
            <p className="text-xs text-muted-foreground">{tools.loading ? t('common:status.loading') : t('nameRule.subGone')}</p>
          )}
        </div>
      )}
    </div>
  )
}
