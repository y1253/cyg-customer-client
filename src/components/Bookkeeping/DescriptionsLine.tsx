import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'
import { DescriptionLink } from './DescriptionLink'

/**
 * step9: the folded "Descriptions: A · B +N more" line under a name. step9 (2026-11-17, third
 * request): under a sub-name too — it shows its descriptions exactly like a name.
 */
export function DescriptionsLine({
  descriptions,
  contains = [],
  onOpen,
  onMore,
  className,
}: {
  descriptions: ReadonlyArray<{ key?: string; description: string }>
  /** step9 (2026-11-17): its "description contains" rule texts, shown first. */
  contains?: readonly string[]
  onOpen?: (description: string) => void
  /** "+N more" opens the full list. */
  onMore: () => void
  className?: string
}) {
  const { t } = useTranslation(['names', 'common'])
  const many = contains.length + descriptions.length
  if (!many) return null
  const shownContains = contains.slice(0, 2)
  const shownDescriptions = descriptions.slice(0, 2 - shownContains.length)
  return (
    <p className={cn('mt-0.5 flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground', className)}>
      <span className="shrink-0 text-muted-foreground/70">{t('descriptions.label')}</span>
      <span
        className="min-w-0 truncate"
        title={[...contains.map((text) => t('contains', { text })), ...descriptions.map((d) => d.description)].join('\n')}
      >
        {shownContains.map((text, i) => (
          <span key={`c:${text}`}>
            {i > 0 && ' · '}
            {t('contains', { text })}
          </span>
        ))}
        {shownDescriptions.map((d, i) => (
          <span key={d.key ?? d.description}>
            {(i > 0 || shownContains.length > 0) && ' · '}
            <DescriptionLink description={d.description} onOpen={onOpen}>
              {d.description}
            </DescriptionLink>
          </span>
        ))}
      </span>
      {many > 2 && (
        <button type="button" onClick={onMore} className="shrink-0 font-medium text-brand hover:underline">
          {t('moreCount', { count: many - 2 })}
        </button>
      )}
    </p>
  )
}
