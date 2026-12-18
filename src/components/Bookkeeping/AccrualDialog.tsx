import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Check, Pencil, Plus, X } from 'lucide-react'
import { isRecordOnly, type AccrualKind, type AccrualType, type LedgerPageRow } from '@/api/bookkeeping'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import {
  useAccrualKinds,
  useCreateAccrual,
  useCreateAccrualKind,
  useDeleteAccrual,
  useDeleteAccrualKind,
  useEditAccrual,
  useRenameAccrualKind,
} from '@/hooks/useAccruals'
import { cn } from '@/lib/utils'
import { NamePicker } from './NamePicker'

/** The two groups the customer picks from: money coming in, money going out. */
const GROUPS: Array<{ key: 'money_in' | 'money_out'; types: AccrualType[] }> = [
  { key: 'money_in', types: ['INVOICE', 'ESTIMATE'] },
  { key: 'money_out', types: ['BILL', 'PURCHASE_ORDER'] },
]

const incoming = (t: AccrualType) => t === 'INVOICE' || t === 'ESTIMATE'

/** What is picked: a built-in type, or one of the customer's own (`kindId`). */
type Pick = { type: AccrualType; kindId?: number }

/**
 * step8 (2026-12-17): "Add accrual" — an invoice / estimate (receivable) or a bill / purchase order (payable)
 * added by hand. It lands in the ledger against "<party> - Receivable|Payable" instead of a bank account and
 * splits like any row. `accrual` = edit that row (its type stays); null = a new one.
 * step8 (2026-12-18, requests #25 / #26): only the TYPE and the NAME are asked — the row starts today at $0.00
 * and its date, amount, category, description and the customer's own columns are filled in on the ledger. The
 * customer can add types of their own (a name, receivable or payable, affects the books or not).
 */
export function AccrualDialog({
  open,
  accrual,
  onOpenChange,
}: {
  open: boolean
  accrual: LedgerPageRow | null
  onOpenChange: (open: boolean) => void
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <AccrualForm key={accrual?.id ?? 'new'} accrual={accrual} onDone={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  )
}

function AccrualForm({ accrual, onDone }: { accrual: LedgerPageRow | null; onDone: () => void }) {
  const { t } = useTranslation(['ledger', 'common'])
  const create = useCreateAccrual()
  const edit = useEditAccrual()
  const remove = useDeleteAccrual()
  const kinds = useAccrualKinds().data ?? []
  const [pick, setPick] = useState<Pick>({
    type: accrual?.accrual?.type ?? 'INVOICE',
    kindId: accrual?.accrual?.kindId,
  })
  const [party, setParty] = useState(accrual?.name ?? '')
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [adding, setAdding] = useState(false)

  const ready = !!party.trim()
  const pending = create.isPending || edit.isPending || remove.isPending
  const error = create.error ?? edit.error ?? remove.error
  const account = party.trim() ? `${party.trim()} - ${incoming(pick.type) ? 'Receivable' : 'Payable'}` : null

  const submit = () => {
    if (!ready || pending) return
    if (accrual) edit.mutate({ id: accrual.id, values: { party: party.trim() } }, { onSuccess: onDone })
    else create.mutate({ type: pick.type, kindId: pick.kindId, party: party.trim() }, { onSuccess: onDone })
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        submit()
      }}
      className="flex flex-col gap-4"
    >
      <DialogHeader>
        <DialogTitle>{accrual ? t('accrual.editTitle') : t('accrual.newTitle')}</DialogTitle>
        <DialogDescription>{t('accrual.text')}</DialogDescription>
      </DialogHeader>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {GROUPS.map((g) => (
          <div key={g.key} className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-muted-foreground">{t(`accrual.${g.key}`)}</span>
            <div className="flex flex-wrap gap-1 rounded-lg border p-1">
              {g.types.map((x) => (
                <TypeChip
                  key={x}
                  label={t(`accrual.types.${x}`)}
                  active={pick.type === x && pick.kindId === undefined}
                  disabled={!!accrual}
                  onClick={() => setPick({ type: x })}
                />
              ))}
              {kinds
                .filter((k) => g.types.includes(k.baseType))
                .map((k) => (
                  <KindChip
                    key={k.id}
                    kind={k}
                    active={pick.kindId === k.id}
                    disabled={!!accrual}
                    onClick={() => setPick({ type: k.baseType, kindId: k.id })}
                    onRemoved={() => pick.kindId === k.id && setPick({ type: k.baseType })}
                  />
                ))}
            </div>
          </div>
        ))}
      </div>
      {isRecordOnly(pick.type) && <p className="text-xs text-muted-foreground">{t('accrual.recordOnly')}</p>}

      {!accrual &&
        (adding ? (
          <NewKindForm
            onCancel={() => setAdding(false)}
            onMade={(k) => {
              setAdding(false)
              setPick({ type: k.baseType, kindId: k.id })
            }}
          />
        ) : (
          <Button type="button" variant="ghost" size="sm" className="-mt-2 w-fit gap-1 text-brand" onClick={() => setAdding(true)}>
            <Plus className="size-3.5" /> {t('accrual.newKind')}
          </Button>
        ))}

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="accrual-party">{t('accrual.name')}</Label>
        <NamePicker
          id="accrual-party"
          value={party}
          onChange={setParty}
          placeholder={t('accrual.partyPlaceholder')}
          autoFocus={!accrual}
        />
        {account && <p className="text-xs text-muted-foreground">{t('accrual.account', { account })}</p>}
      </div>

      {!accrual && <p className="text-xs text-muted-foreground">{t('accrual.restOnLedger')}</p>}

      {error && <p className="text-sm text-destructive">{error.message}</p>}

      <DialogFooter className="gap-2">
        {accrual && (
          <Button
            type="button"
            variant="ghost"
            disabled={pending}
            className="mr-auto text-destructive hover:text-destructive"
            onClick={() =>
              confirmDelete ? remove.mutate(accrual.id, { onSuccess: onDone }) : setConfirmDelete(true)
            }
          >
            {confirmDelete ? t('accrual.deleteConfirm') : t('common:actions.delete')}
          </Button>
        )}
        <DialogClose render={<Button type="button" variant="outline" />}>{t('common:actions.cancel')}</DialogClose>
        <Button type="submit" disabled={!ready || pending} className="bg-brand text-white hover:bg-brand/85">
          {pending ? t('common:actions.saving') : accrual ? t('common:actions.save') : t('accrual.addRow')}
        </Button>
      </DialogFooter>
    </form>
  )
}

function TypeChip({
  label,
  active,
  disabled,
  onClick,
}: {
  label: string
  active: boolean
  disabled: boolean
  onClick: () => void
}) {
  return (
    <Button
      type="button"
      size="sm"
      variant={active ? 'default' : 'ghost'}
      disabled={disabled && !active}
      onClick={onClick}
      className={cn('h-8 px-2 text-xs', active && 'bg-brand text-white hover:bg-brand/85')}
    >
      {label}
    </Button>
  )
}

/** One of the customer's own types: pick it, rename it in place, or remove it. */
function KindChip({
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

/** "+ New type": its name, money in or out, and whether it affects the books. */
function NewKindForm({ onCancel, onMade }: { onCancel: () => void; onMade: (k: AccrualKind) => void }) {
  const { t } = useTranslation(['ledger', 'common'])
  const create = useCreateAccrualKind()
  const [name, setName] = useState('')
  const [isIncoming, setIncoming] = useState(true)
  const [posts, setPosts] = useState(true)
  return (
    <div className="-mt-1 flex flex-col gap-3 rounded-lg border bg-muted/30 p-3">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="accrual-kind-name">{t('accrual.newKindName')}</Label>
        <Input
          id="accrual-kind-name"
          value={name}
          maxLength={64}
          autoFocus
          placeholder={t('accrual.newKindPlaceholder')}
          onChange={(e) => setName(e.target.value)}
        />
      </div>
      <div className="grid grid-cols-2 gap-1 rounded-lg border bg-background p-1">
        {[true, false].map((v) => (
          <TypeChip
            key={String(v)}
            label={v ? t('accrual.receivable') : t('accrual.payable')}
            active={isIncoming === v}
            disabled={false}
            onClick={() => setIncoming(v)}
          />
        ))}
      </div>
      <label className="flex items-center justify-between gap-3 text-sm">
        <span className="flex flex-col">
          {t('accrual.affectsBooks')}
          <span className="text-xs text-muted-foreground">{t('accrual.affectsBooksHint')}</span>
        </span>
        <Switch checked={posts} onCheckedChange={setPosts} />
      </label>
      {create.error && <p className="text-xs text-destructive">{create.error.message}</p>}
      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
          {t('common:actions.cancel')}
        </Button>
        <Button
          type="button"
          size="sm"
          disabled={!name.trim() || create.isPending}
          className="bg-brand text-white hover:bg-brand/85"
          onClick={() => create.mutate({ name: name.trim(), incoming: isIncoming, posts }, { onSuccess: onMade })}
        >
          {t('accrual.addKind')}
        </Button>
      </div>
    </div>
  )
}
