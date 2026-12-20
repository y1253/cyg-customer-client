import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { useSetSubNameSettings } from '@/hooks/splits/useSetSubNameSettings'
import { useSaveNameGroup } from '@/hooks/names/useSaveNameGroup'
import { useSetNameGroup } from '@/hooks/names/useSetNameGroup'
import { ErrorText } from '@/components/common/ErrorText'
import type { Dispatch, SetStateAction } from 'react'

/** A group being created (id undefined) or renamed; `assign` / `assignSub` = the name / sub-name whose chip asked for it. */
export type GroupEdit = {
  id?: number
  name: string
  assign?: string
  assignSub?: { id: number; name: string }
}

interface GroupEditDialogProps {
  groupEdit: GroupEdit | null
  setGroupEdit: Dispatch<SetStateAction<GroupEdit | null>>
  saveGroup: ReturnType<typeof useSaveNameGroup>
  setGroup: ReturnType<typeof useSetNameGroup>
  setSubSettings: ReturnType<typeof useSetSubNameSettings>
}

/** Creates or renames a Names-tab group; a group made from a chip takes that name / sub-name in. */
export function GroupEditDialog({ groupEdit, setGroupEdit, saveGroup, setGroup, setSubSettings }: GroupEditDialogProps) {
  const { t } = useTranslation(['names', 'common'])
  return (
    <Dialog open={!!groupEdit} onOpenChange={(o) => !o && setGroupEdit(null)}>
      <DialogContent>
        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault()
            const name = groupEdit?.name.trim()
            if (!groupEdit || !name) return
            saveGroup.mutate(
              { id: groupEdit.id, name },
              {
                onSuccess: (data) => {
                  const made = data.groups?.find((g) => g.label.toLowerCase() === name.toLowerCase())
                  if (groupEdit.assign && made) setGroup.mutate({ name: groupEdit.assign, group: made.key })
                  if (groupEdit.assignSub && made) setSubSettings.mutate({ id: groupEdit.assignSub.id, group: made.key })
                  setGroupEdit(null)
                },
              },
            )
          }}
        >
          <DialogHeader>
            <DialogTitle>
              {groupEdit?.id
                ? t('groupDialog.rename')
                : groupEdit?.assign || groupEdit?.assignSub
                  ? t('groupDialog.newFor', { name: groupEdit.assign ?? groupEdit.assignSub?.name })
                  : t('groupDialog.add')}
            </DialogTitle>
            <DialogDescription>{t('groupDialog.text')}</DialogDescription>
          </DialogHeader>
          <Input
            autoFocus
            maxLength={64}
            value={groupEdit?.name ?? ''}
            onChange={(e) => setGroupEdit((g) => (g ? { ...g, name: e.target.value } : g))}
            placeholder={t('groupDialog.placeholder')}
          />
          <ErrorText error={saveGroup.error} />
          <DialogFooter>
            <DialogClose render={<Button type="button" variant="outline" />}>{t('common:actions.cancel')}</DialogClose>
            <Button type="submit" disabled={saveGroup.isPending || !groupEdit?.name.trim()}>
              {saveGroup.isPending
                ? t('common:actions.saving')
                : groupEdit?.id
                  ? t('common:actions.rename')
                  : t('groupDialog.submitAdd')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
