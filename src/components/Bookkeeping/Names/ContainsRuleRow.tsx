import { useTranslation } from 'react-i18next'
import { ListFilter, Pencil, Trash2 } from 'lucide-react'
import { type ContainsRule } from '@/api/bookkeeping/names'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { rowsLabel } from './name-badges'

/**
 * A customer's "description contains …" rule: the text, what it gives (name and/or
 * category) and how many rows it reaches. Edit, or delete it (its rows go back to the
 * default).
 */
export function ContainsRuleRow({
  rule,
  onEdit,
  onDelete,
  deleting,
}: {
  rule: ContainsRule
  onEdit: () => void
  onDelete: () => void
  deleting: boolean
}) {
  const { t } = useTranslation(['names', 'common'])
  const gives = [rule.name, rule.category].filter(Boolean).join(' · ')
  return (
    <li className="flex items-center gap-4 px-5 py-3">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand/10 text-brand">
        <ListFilter className="size-4" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium text-[#0B1C2C]" title={rule.text}>
          {t('containsRule.title', { text: rule.text })}
        </p>
        <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
          <Badge className="bg-brand/10 text-brand">{t('containsRule.badge')}</Badge>
          <span className="truncate text-sm text-muted-foreground">→ {gives}</span>
          <span className="text-xs text-muted-foreground/80 tabular-nums">· {rowsLabel(rule.rows)}</span>
        </div>
      </div>
      <div className="flex shrink-0 gap-1">
        <Button variant="ghost" size="icon-sm" title={t('containsRule.edit')} onClick={onEdit}>
          <Pencil />
        </Button>
        <Button
          variant="ghost"
          size="icon-sm"
          title={t('containsRule.delete')}
          disabled={deleting}
          onClick={onDelete}
          className="text-muted-foreground hover:text-destructive"
        >
          <Trash2 />
        </Button>
      </div>
    </li>
  )
}
