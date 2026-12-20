import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Check, Pencil, X } from 'lucide-react'
import { type AccrualKind } from '@/api/bookkeeping/accruals'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useDeleteAccrualKind } from '@/hooks/accruals/useDeleteAccrualKind'
import { useRenameAccrualKind } from '@/hooks/accruals/useRenameAccrualKind'
import { TypeChip } from './TypeChip'

/** One of the customer's own types: pick it, rename it in place, or remove it. */
export function KindChip({
  kind,
  active,
  disabled,
  onClick,
  onRemoved,
}: {
  kind: AccrualKind
  active: boolean
  disabled: boolean
  onClick: () => void
  onRemoved: () => void
}) {
  const { t } = useTranslation(['ledger', 'common'])
  const rename = useRenameAccrualKind()
  const remove = useDeleteAccrualKind()
  const [renaming, setRenaming] = useState(false)
  const [name, setName] = useState(kind.name)
  if (renaming) {
    return (
      <span className="flex flex-col gap-0.5">
        <span className="flex items-center gap-1">
          <Input value={name} maxLength={64} autoFocus onChange={(e) => setName(e.target.value)} className="h-8 w-32 text-xs" />
          <Button
            type="button"
            size="icon-sm"
            variant="ghost"
            aria-label={t('common:actions.save')}
            disabled={!name.trim() || rename.isPending}
            onClick={() => rename.mutate({ id: kind.id, name: name.trim() }, { onSuccess: () => setRenaming(false) })}
          >
            <Check className="size-3.5" />
          </Button>
          <Button type="button" size="icon-sm" variant="ghost" aria-label={t('common:actions.cancel')} onClick={() => setRenaming(false)}>
            <X className="size-3.5" />
          </Button>
        </span>
        {rename.error && <span className="text-[11px] text-destructive">{rename.error.message}</span>}
      </span>
    )
  }
  return (
    <span className="group/kind inline-flex items-center">
      <TypeChip label={kind.name} active={active} disabled={disabled} onClick={onClick} />
      {!disabled && (
        <span className="hidden items-center group-hover/kind:inline-flex [@media(hover:none)]:inline-flex">
          <button
            type="button"
            title={t('accrual.renameKind')}
            onClick={() => {
              setName(kind.name)
              setRenaming(true)
            }}
            className="rounded p-1 text-muted-foreground hover:text-foreground"
          >
            <Pencil className="size-3" />
          </button>
          <button
            type="button"
            title={t('accrual.removeKind')}
            disabled={remove.isPending}
            onClick={() => remove.mutate(kind.id, { onSuccess: onRemoved })}
            className="rounded p-1 text-muted-foreground hover:text-destructive"
          >
            <X className="size-3" />
          </button>
        </span>
      )}
    </span>
  )
}
