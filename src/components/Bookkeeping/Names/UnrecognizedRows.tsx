import { useTranslation } from 'react-i18next'
import { type UnrecognizedName } from '@/api/bookkeeping/names'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useUnrecognized } from '@/hooks/names/useUnrecognized'
import { UnclarifiedTable } from '../UnclarifiedTable'

/** step11 (2026-11-23): the Unclarified row opened — its nameless descriptions, loaded from the server now. */
export function UnrecognizedRows({
  query,
  matched,
  onAssign,
  onOpenDescription,
}: {
  query: string
  matched: (d: { key?: string; description: string }) => boolean
  onAssign: (u: UnrecognizedName) => void
  /** 2026-12-17 (request #5): a description clicked — its nameless rows in the ledger. */
  onOpenDescription?: (description: string) => void
}) {
  const { t } = useTranslation(['names', 'common'])
  const list = useUnrecognized(query)
  return (
    <div className="mt-2 ml-13 rounded-lg bg-muted/40 p-2">
      {list.isPending ? (
        <Skeleton className="h-10" />
      ) : (
        <UnclarifiedTable
          rows={list.data ?? []}
          highlighted={(u) => matched({ key: u.key, description: u.sampleDescription })}
          onOpen={onOpenDescription && ((u) => onOpenDescription(u.sampleDescription))}
          actions={(u) => (
            <Button variant="outline" size="xs" onClick={() => onAssign(u)}>
              {t('assign')}
            </Button>
          )}
        />
      )}
    </div>
  )
}
