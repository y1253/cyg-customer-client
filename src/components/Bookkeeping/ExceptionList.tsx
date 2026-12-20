import { Trans, useTranslation } from 'react-i18next'
import type { NameDescription } from '@/api/bookkeeping/names'
import { currentLocale } from '@/i18n'
import { cn } from '@/lib/utils'

/**
 * The rows of ONE description that left its name / sub-name one time — renamed (a link to
 * where they are now), only their category changed, or a split named apart from its
 * transaction. step12 (2026-11-20): shared by names, sub-names and the name window.
 */
export function ExceptionList({
  exceptions,
  onGoTo,
  className,
}: {
  exceptions: NonNullable<NameDescription['exceptions']>
  onGoTo?: (name: string) => void
  className?: string
}) {
  const { t } = useTranslation(['names', 'common'])
  return (
    <ul className={cn('mt-0.5 mb-1 ml-4 flex flex-col gap-0.5 border-l-2 border-amber-300 pl-3 text-xs', className)}>
      {exceptions.map((e) => (
        <li key={`${e.name}|${e.category ?? ''}|${e.split ? 's' : ''}`} className="flex flex-wrap items-center gap-x-2">
          {e.category ? (
            <span className="text-muted-foreground">
              <Trans
                t={t}
                i18nKey="exceptions.onlyRows"
                count={e.rows}
                values={{ category: e.category }}
                components={{ b: <span className="font-medium text-amber-800" /> }}
              />
            </span>
          ) : (
            <>
              <span className="text-muted-foreground">{e.split ? t('exceptions.splitNamed') : t('exceptions.renamedTo')}</span>
              {onGoTo ? (
                <button
                  type="button"
                  onClick={() => onGoTo(e.name)}
                  className="font-medium text-amber-800 underline hover:text-amber-950"
                >
                  {e.name}
                </button>
              ) : (
                <span className="font-medium text-amber-800">{e.name}</span>
              )}
            </>
          )}
          <span className="text-muted-foreground/80 tabular-nums">
            · {t('rows', { count: e.rows, n: e.rows.toLocaleString(currentLocale()) })}
          </span>
        </li>
      ))}
    </ul>
  )
}
