import { useTranslation } from 'react-i18next'
import { ruleConflictOf, type MergeEnd } from '@/api/bookkeeping/names'
import { Button } from '@/components/ui/button'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useSetSubNameParent } from '@/hooks/splits/useSetSubNameParent'
import { useMergeNames } from '@/hooks/names/useMergeNames'
import { ErrorText } from '@/components/common/ErrorText'

interface MergeNamesDialogProps {
  merging: { from: MergeEnd; into: MergeEnd } | null
  setMerging: (m: { from: MergeEnd; into: MergeEnd } | null) => void
  /** A sub-name moving under another name: its name there. */
  moving: { name: string; clash: boolean; category: string } | null
  merge: ReturnType<typeof useMergeNames>
  setSubParent: ReturnType<typeof useSetSubNameParent>
}

/** Confirms a name / sub-name dropped on another: merge it in, or (a sub-name onto a name) make it a sub-name there. */
export function MergeNamesDialog({ merging, setMerging, moving, merge, setSubParent }: MergeNamesDialogProps) {
  const { t } = useTranslation(['names', 'common'])
  return (
    <Dialog
      open={!!merging}
      onOpenChange={(o) => {
        if (o) return
        setMerging(null)
        merge.reset()
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {t(moving ? 'merge.titleMove' : 'merge.title', { from: merging?.from.name, into: merging?.into.name })}
          </DialogTitle>
          <DialogDescription>
            {t(
              merging?.from.wrapper && !merging.from.subId
                ? merging.into.subId
                  ? 'merge.wrapperIntoSub'
                  : 'merge.fromWrapper'
                : merging?.into.wrapper
                ? 'merge.intoWrapper'
                : merging?.into.subId
                  ? merging.into.category
                    ? 'merge.intoSubCategory'
                    : 'merge.intoSub'
                  : merging?.from.subId
                    ? 'merge.fromSub'
                    : 'merge.plain',
              { from: merging?.from.name, into: merging?.into.name, category: merging?.into.category },
            )}{' '}
            {t(
              merging?.from.subId || merging?.from.wrapper ? 'merge.subRemoved' : 'merge.dropped',
              { from: merging?.from.name },
            )}{' '}
            {t('merge.noUndo')}
          </DialogDescription>
        </DialogHeader>
        {moving && merging && (
          <div className="rounded-lg border bg-muted/30 p-3 text-sm">
            <p className="font-medium text-[#0B1C2C]">{t('merge.orSub', { name: merging.into.name })}</p>
            <p className="mt-1 text-muted-foreground">
              {t('merge.orSubText', { into: merging.into.name, name: moving.name })}
              {moving.clash && ` ${t('merge.clash', { into: merging.into.name, category: moving.category })}`}
              {!merging.into.wrapper && ` ${t('merge.noSubs', { into: merging.into.name })}`}
            </p>
          </div>
        )}
        {merge.error && !ruleConflictOf(merge.error) && (
          <ErrorText>{merge.error.message}</ErrorText>
        )}
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>{t('common:actions.cancel')}</DialogClose>
          {moving && (
            <Button
              variant="outline"
              disabled={setSubParent.isPending || merge.isPending}
              onClick={() => {
                if (!merging?.from.subId) return
                setSubParent.mutate(
                  { id: merging.from.subId, name: merging.into.name },
                  { onSettled: () => setMerging(null) },
                )
              }}
            >
              {setSubParent.isPending ? t('merge.moving') : t('merge.makeSub', { name: merging?.into.name })}
            </Button>
          )}
          <Button
            disabled={merge.isPending || setSubParent.isPending}
            onClick={() => {
              if (!merging) return
              // step9 (2026-11-18, part 2): a sub-name is already gone from the list — close now.
              // A failed merge keeps the window open with the reason (it used to close silently).
              merge.mutate(merging, { onSuccess: () => setMerging(null) })
              if (merging.from.subId) setMerging(null)
            }}
          >
            {merge.isPending ? t('merge.merging') : t('merge.submit')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
