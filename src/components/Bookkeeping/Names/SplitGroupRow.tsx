import { useTranslation } from 'react-i18next'
import { Pencil, Trash2 } from 'lucide-react'
import { type SplitGroup, type TaxAgency } from '@/api/bookkeeping/tax'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { cn } from '@/lib/utils'
import { TypeIcon } from './TypeIcon'
import { TYPE_BADGE } from './name-badges'

interface SplitGroupRowProps {
  g: SplitGroup
  /** Every split rule of the book (to name the group's). */
  agencies: TaxAgency[]
  saving: boolean
  onToggle: (active: boolean) => void
  onEdit: () => void
  onDelete: () => void
}

/** A split group on the Names tab: its rules, its on / off switch (for all of them), edit and delete. */
export function SplitGroupRow({ g, agencies, saving, onToggle, onEdit, onDelete }: SplitGroupRowProps) {
  const { t } = useTranslation(['names', 'common'])
  return (
    <li className={cn(!g.active && 'opacity-60')}>
      <div className="flex items-center gap-4 px-5 py-3.5">
        <TypeIcon type="AGENCY" />
        <div className="min-w-0 flex-1">
          <p className="truncate font-medium text-[#0B1C2C]">{g.name}</p>
          <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
            <Badge className={TYPE_BADGE.AGENCY}>{t('splitGroup.badge')}</Badge>
            <span className="text-sm text-muted-foreground">
              {g.agencyIds.length
                ? t('splitGroup.rules', {
                    rules: g.agencyIds
                      .map((id) => agencies.find((a) => a.id === id)?.name)
                      .filter(Boolean)
                      .join(' · '),
                  })
                : t('splitGroup.noRules')}
            </span>
          </div>
        </div>
        <label className="flex items-center gap-2 text-sm text-muted-foreground">
          <span className="hidden sm:inline">{g.active ? t('splitGroup.active') : t('common:status.off')}</span>
          <Switch
            checked={g.active}
            disabled={saving}
            onCheckedChange={onToggle}
            className="data-checked:bg-brand"
            aria-label={t('splitGroup.activeAria', { name: g.name })}
            title={t('splitGroup.switchTitle')}
          />
        </label>
        <div className="flex shrink-0 gap-1">
          <Button
            variant="ghost"
            size="icon-sm"
            title={t('splitGroup.edit')}
            onClick={onEdit}
          >
            <Pencil />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            title={t('splitGroup.delete')}
            className="text-muted-foreground hover:text-destructive"
            onClick={onDelete}
          >
            <Trash2 />
          </Button>
        </div>
      </div>
    </li>
  )
}
