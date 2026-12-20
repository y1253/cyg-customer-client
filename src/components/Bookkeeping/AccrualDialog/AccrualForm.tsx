import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Plus } from 'lucide-react'
import { isRecordOnly, type AccrualType } from '@/api/bookkeeping/accruals'
import type { LedgerPageRow } from '@/api/bookkeeping/ledger'
import { Button } from '@/components/ui/button'
import { DialogClose, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { useAccrualKinds } from '@/hooks/accruals/useAccrualKinds'
import { useCreateAccrual } from '@/hooks/accruals/useCreateAccrual'
import { useDeleteAccrual } from '@/hooks/accruals/useDeleteAccrual'
import { useEditAccrual } from '@/hooks/accruals/useEditAccrual'
import { NamePicker } from '../NamePicker'
import { ErrorText } from '@/components/common/ErrorText'
import { KindChip } from './KindChip'
import { NewKindForm } from './NewKindForm'
import { TypeChip } from './TypeChip'

/** The two groups the customer picks from: money coming in, money going out. */
const GROUPS: Array<{ key: 'money_in' | 'money_out'; types: AccrualType[] }> = [
  { key: 'money_in', types: ['INVOICE', 'ESTIMATE'] },
  { key: 'money_out', types: ['BILL', 'PURCHASE_ORDER'] },
]

const incoming = (t: AccrualType) => t === 'INVOICE' || t === 'ESTIMATE'

/** What is picked: a built-in type, or one of the customer's own (`kindId`). */
type Pick = { type: AccrualType; kindId?: number }

export function AccrualForm({ accrual, onDone }: { accrual: LedgerPageRow | null; onDone: () => void }) {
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

      <ErrorText error={error} />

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
