import { Trans, useTranslation } from 'react-i18next'
import type { NameExceptionOf } from '@/api/bookkeeping/names'
import { cn } from '@/lib/utils'
import { DescriptionLink } from './DescriptionLink'

/** "One row is an exception from Walmart (“POS WALMART…”)" — the rows of this name / sub-name that left another. */
export function ExceptionOfLines({
  items,
  onGoTo,
  onOpenDescription,
  className,
}: {
  items: readonly NameExceptionOf[]
  onGoTo?: (name: string) => void
  onOpenDescription?: (description: string) => void
  className?: string
}) {
  const { t } = useTranslation(['names', 'common'])
  return (
    <>
      {items.map((x) => (
        <p key={`${x.main}|${x.key}`} className={cn('mt-0.5 text-xs text-amber-800', className)}>
          <Trans
            t={t}
            i18nKey={x.split ? 'exceptions.splitFrom' : 'exceptions.exceptionFrom'}
            count={x.rows}
            values={{ main: x.main }}
            components={{
              main: onGoTo ? (
                <button type="button" onClick={() => onGoTo(x.main)} className="font-medium underline hover:text-amber-950" />
              ) : (
                <span className="font-medium" />
              ),
            }}
          />{' '}
          <DescriptionLink description={x.description} onOpen={onOpenDescription} className="text-amber-800/70">
            {t('exceptions.quoted', { description: x.description })}
          </DescriptionLink>
        </p>
      ))}
    </>
  )
}
