import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { type NameGroup } from '@/api/bookkeeping/names'
import { Button } from '@/components/ui/button'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { useAddName } from '@/hooks/name-files/useAddName'
import { cn } from '@/lib/utils'
import { ErrorText } from '@/components/common/ErrorText'

/** step2 (2026-11-11): add a name by hand — then its folder opens, ready for files. */
export function AddNameDialog({
  open,
  onOpenChange,
  groups,
  onAdded,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  groups: NameGroup[]
  onAdded: (name: string) => void
}) {
  const { t } = useTranslation(['names', 'common'])
  const add = useAddName()
  const [name, setName] = useState('')
  const [group, setGroup] = useState<string | null>(null)
  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        onOpenChange(o)
        if (!o) {
          setName('')
          setGroup(null)
          add.reset()
        }
      }}
    >
      <DialogContent>
        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault()
            const typed = name.trim()
            if (!typed) return
            add.mutate(
              { name: typed, group },
              {
                onSuccess: (r) => {
                  onOpenChange(false)
                  setName('')
                  setGroup(null)
                  onAdded(r.name)
                },
              },
            )
          }}
        >
          <DialogHeader>
            <DialogTitle>{t('addName.title')}</DialogTitle>
            <DialogDescription>{t('addName.text')}</DialogDescription>
          </DialogHeader>
          <Input
            autoFocus
            value={name}
            maxLength={191}
            onChange={(e) => setName(e.target.value)}
            placeholder={t('addName.placeholder')}
          />
          <div className="flex flex-wrap gap-1.5">
            {groups.map((g) => (
              <button
                key={g.key}
                type="button"
                aria-pressed={group === g.key}
                onClick={() => setGroup(group === g.key ? null : g.key)}
                className={cn(
                  'rounded-full px-3 py-1 text-xs font-medium ring-1',
                  group === g.key ? 'bg-brand text-white ring-brand' : 'bg-white text-muted-foreground ring-black/10',
                )}
              >
                {g.label}
              </button>
            ))}
          </div>
          <ErrorText error={add.error} />
          <DialogFooter>
            <DialogClose render={<Button type="button" variant="outline" />}>{t('common:actions.cancel')}</DialogClose>
            <Button type="submit" disabled={!name.trim() || add.isPending} className="bg-brand text-white hover:bg-brand/85">
              {t('addName.submit')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
