import { useTranslation } from 'react-i18next'
import { ChevronDown } from 'lucide-react'
import { type ContainsRule } from '@/api/bookkeeping/names'
import { cn } from '@/lib/utils'
import { ContainsRuleRow } from './ContainsRuleRow'

interface CategoryOnlyRulesProps {
  rules: ContainsRule[]
  open: boolean
  onToggleOpen: () => void
  onEdit: (rule: ContainsRule) => void
  onDelete: (rule: ContainsRule) => void
  deleting: (rule: ContainsRule) => boolean
}

/** The "description contains" rules that only set a category, folded under one header. */
export function CategoryOnlyRules({ rules, open, onToggleOpen, onEdit, onDelete, deleting }: CategoryOnlyRulesProps) {
  const { t } = useTranslation(['names', 'common'])
  return (
    <div className="border-t">
      <button
        type="button"
        onClick={onToggleOpen}
        className="flex w-full items-center gap-2 px-5 py-2.5 text-left text-xs font-semibold tracking-wide text-muted-foreground uppercase hover:bg-muted/40"
      >
        <ChevronDown className={cn('size-4 transition-transform', open && 'rotate-180')} />
        {t('tab.categoryOnly', { count: rules.length })}
      </button>
      {open && (
        <ul className="divide-y">
          {rules.map((r) => (
            <ContainsRuleRow
              key={`c:${r.key}`}
              rule={r}
              onEdit={() => onEdit(r)}
              onDelete={() => onDelete(r)}
              deleting={deleting(r)}
            />
          ))}
        </ul>
      )}
    </div>
  )
}
