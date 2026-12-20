import { useTranslation } from 'react-i18next'
import type { NameAnswerTarget } from '@/api/customColumns'
import { Label } from '@/components/ui/label'
import { useCustomColumns } from '@/hooks/custom-columns/useCustomColumns'
import { CustomCell } from './CustomCell'
import { defaultOf } from './name-column-answers'

/**
 * step9 (2026-11-19): inside a name's / sub-name's Edit window — its default answer in each of the book's own
 * columns (the same as "Answers per name" in the column's window).
 */
export function NameColumnAnswersSection({ target }: { target: NameAnswerTarget }) {
  const { t } = useTranslation(['names', 'common'])
  const columns = useCustomColumns()
  const list = columns.data?.columns ?? []
  if (!list.length) return null
  const answers = columns.data?.nameAnswers ?? []
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <div className="flex flex-col gap-0.5">
        <Label>{t('columnAnswers.yourColumns')}</Label>
        <span className="text-xs text-muted-foreground">
          {t('columnAnswers.sectionHelp')}
        </span>
      </div>
      <ul className="flex min-w-0 flex-col gap-1">
        {list.map((c) => (
          <li key={c.id} className="grid grid-cols-[minmax(0,1fr)_minmax(0,11rem)] items-center gap-2">
            <span className="truncate text-sm" title={c.name}>
              {c.name}
            </span>
            <CustomCell column={c} answer={defaultOf(answers, c.id, target)} nameTarget={target} emptyLabel={t('columnAnswers.noDefault')} />
          </li>
        ))}
      </ul>
    </div>
  )
}
