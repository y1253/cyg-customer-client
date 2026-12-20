import type { NameGroup, SubName } from '@/api/bookkeeping/names'
import type { TaxAgency } from '@/api/bookkeeping/tax'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { SubNameSettings } from './SubNameSettings'

/**
 * step9 part 3 (2026-11-15, user: "a subname should have all the settings like a regular name
 * has"): a sub-name's own name, group, split rules and profile. Its category is changed on
 * its line (every row of it moves); its files are in its own folder (the folder icon).
 */
export function SubNameDialog({
  sub,
  open,
  onOpenChange,
  groups,
  parentGroup,
  agencies,
  parentAgencyIds,
}: {
  sub: SubName
  open: boolean
  onOpenChange: (open: boolean) => void
  groups: NameGroup[]
  parentGroup: string
  agencies: TaxAgency[]
  parentAgencyIds: number[]
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        {open && (
          <SubNameSettings
            key={sub.id}
            sub={sub}
            groups={groups}
            parentGroup={parentGroup}
            agencies={agencies}
            parentAgencyIds={parentAgencyIds}
            onDone={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}
