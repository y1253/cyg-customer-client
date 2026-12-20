import { useTranslation } from 'react-i18next'
import { Pencil, Trash2 } from 'lucide-react'
import { rateLabel, type TaxAgency } from '@/api/bookkeeping/tax'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { cn } from '@/lib/utils'
import { TypeIcon } from './TypeIcon'
import { TYPE_BADGE } from './name-badges'

interface AgencyRowProps {
  a: TaxAgency
  /** The name of its split group, if any. */
  inGroup: string | undefined
  saving: boolean
  onToggle: (active: boolean) => void
  onEdit: () => void
  onDelete: () => void
}

/** A split rule on the Names tab. step9 (2026-11-18, part 4): a rule looks individual even in a group — the group only shows as a chip; a rule in a group is switched on / off on its group. */
export function AgencyRow({ a, inGroup, saving, onToggle, onEdit, onDelete }: AgencyRowProps) {
  const { t } = useTranslation(['names', 'common'])
  return (
    <li className={cn('flex items-center gap-4 px-5 py-3.5', !a.active && 'opacity-60')}>
      <TypeIcon type="AGENCY" />
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium text-[#0B1C2C]">{a.name}</p>
        <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
          <Badge className={TYPE_BADGE.AGENCY}>{t('type.AGENCY')}</Badge>
          <span className="text-sm text-muted-foreground tabular-nums">
            {a.rates.map(rateLabel).join(' · ')}
            {a.category && <> → {a.category}</>}
          </span>
          {inGroup && (
            <span className="rounded bg-amber-100 px-1.5 text-xs text-amber-800" title={t('agency.inGroupTitle')}>
              {t('agency.inGroup', { group: inGroup })}
            </span>
          )}
        </div>
      </div>
      {inGroup ? (
        // step9 (2026-11-18): a rule in a group is switched on / off on its group.
        <span className="text-xs text-muted-foreground">
          {t(a.active ? 'agency.onWith' : 'agency.offWith', { group: inGroup })}
        </span>
      ) : (
        <label className="flex items-center gap-2 text-sm text-muted-foreground">
          <span className="hidden sm:inline">{a.active ? t('active') : t('agency.off')}</span>
          <Switch
            checked={a.active}
            disabled={saving}
            onCheckedChange={onToggle}
            className="data-checked:bg-brand"
            aria-label={t('agency.activeAria', { name: a.name })}
          />
        </label>
      )}
      <div className="flex shrink-0 gap-1">
        <Button variant="ghost" size="icon-sm" title={t('common:actions.edit')} onClick={onEdit}>
          <Pencil />
        </Button>
        <Button
          variant="ghost"
          size="icon-sm"
          title={t('common:actions.delete')}
          className="text-muted-foreground hover:text-destructive"
          onClick={onDelete}
        >
          <Trash2 />
        </Button>
      </div>
    </li>
  )
}
