import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { isRecordOnly, type AccrualType, type LedgerPageRow } from '@/api/bookkeeping'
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
import { useCreateAccrual, useDeleteAccrual, useEditAccrual } from '@/hooks/useAccruals'
import { useCreateAccount } from '@/hooks/useCreateAccount'
import { categoryChoice, choiceReady, resolveChoice, type CategoryChoice } from '@/lib/categoryChoice'
import { cn } from '@/lib/utils'
import { CategoryField } from './CategoryField'
import { NamePicker } from './NamePicker'

/** The two groups the customer picks from: money coming in, money going out. */
const GROUPS: Array<{ key: 'money_in' | 'money_out'; types: AccrualType[] }> = [
  { key: 'money_in', types: ['INVOICE', 'ESTIMATE'] },
  { key: 'money_out', types: ['BILL', 'PURCHASE_ORDER'] },
]

const incoming = (t: AccrualType) => t === 'INVOICE' || t === 'ESTIMATE'

const today = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/**
 * step8 (2026-12-17): "Add accrual" — an invoice / estimate (receivable) or a bill / purchase order (payable)
 * added by hand. It lands in the ledger against "<party> - Receivable|Payable" instead of a bank account and
 * splits like any row. `accrual` = edit that row (its type stays); null = a new one.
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
  const newAccount = useCreateAccount()
  const [type, setType] = useState<AccrualType>(accrual?.accrual?.type ?? 'INVOICE')
  const [party, setParty] = useState(accrual?.name ?? '')
  const [date, setDate] = useState(accrual?.postingDate ?? today())
  const [amount, setAmount] = useState(
    accrual ? String(Math.abs(accrual.fullAmount ?? accrual.amount)) : '',
  )
  const [choice, setChoice] = useState<CategoryChoice>(() => ({
    ...categoryChoice(accrual?.offsetAccount ?? null),
    newType: incoming(accrual?.accrual?.type ?? 'INVOICE') ? 'INCOME' : 'EXPENSE',
  }))
  const [docNumber, setDocNumber] = useState(accrual?.accrual?.docNumber ?? '')
  const [dueDate, setDueDate] = useState(accrual?.accrual?.dueDate ?? '')
  const [description, setDescription] = useState(accrual?.description ?? '')
  const [confirmDelete, setConfirmDelete] = useState(false)

  const value = Number(amount)
  const ready = !!party.trim() && !!date && Number.isFinite(value) && value > 0 && choiceReady(choice)
  const pending = create.isPending || edit.isPending || remove.isPending || newAccount.isPending
  const error = create.error ?? edit.error ?? remove.error ?? newAccount.error
  const account = party.trim() ? `${party.trim()} - ${incoming(type) ? 'Receivable' : 'Payable'}` : null

  const pick = (next: AccrualType) => {
    setType(next)
    // A new category's type follows the side: income for money in, an expense for money out.
    setChoice((c) => ({ ...c, newType: incoming(next) ? 'INCOME' : 'EXPENSE' }))
  }

  const submit = async () => {
    if (!ready || pending) return
    const category = await resolveChoice(choice, newAccount)
    if (!category) return
    const values = {
      party: party.trim(),
      date,
      amount: Math.round(value * 100) / 100,
      category,
      description: description.trim(),
      docNumber: docNumber.trim(),
      dueDate,
    }
    if (accrual) edit.mutate({ id: accrual.id, values }, { onSuccess: onDone })
    else create.mutate({ type, ...values }, { onSuccess: onDone })
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        void submit()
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
            <div className="grid grid-cols-2 gap-1 rounded-lg border p-1">
              {g.types.map((x) => (
                <Button
                  key={x}
                  type="button"
                  size="sm"
                  variant={type === x ? 'default' : 'ghost'}
                  disabled={!!accrual && type !== x}
                  onClick={() => pick(x)}
                  className={cn('h-8 px-2 text-xs', type === x && 'bg-brand text-white hover:bg-brand/85')}
                >
                  {t(`accrual.types.${x}`)}
                </Button>
              ))}
            </div>
          </div>
        ))}
      </div>
      {isRecordOnly(type) && <p className="text-xs text-muted-foreground">{t('accrual.recordOnly')}</p>}

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="accrual-party">{incoming(type) ? t('accrual.partyIn') : t('accrual.partyOut')}</Label>
        <NamePicker
          id="accrual-party"
          value={party}
          onChange={setParty}
          placeholder={t('accrual.partyPlaceholder')}
          autoFocus={!accrual}
        />
        {account && <p className="text-xs text-muted-foreground">{t('accrual.account', { account })}</p>}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="accrual-date">{t('accrual.date')}</Label>
          <Input id="accrual-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="accrual-amount">{t('accrual.amount')}</Label>
          <Input
            id="accrual-amount"
            type="number"
            inputMode="decimal"
            min="0.01"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label>{t('accrual.category')}</Label>
        <CategoryField value={choice} onChange={setChoice} />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="accrual-number">{t('accrual.docNumber')}</Label>
          <Input id="accrual-number" value={docNumber} maxLength={64} onChange={(e) => setDocNumber(e.target.value)} />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="accrual-due">{t('accrual.dueDate')}</Label>
          <Input id="accrual-due" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="accrual-description">{t('accrual.description')}</Label>
        <Input
          id="accrual-description"
          value={description}
          maxLength={512}
          placeholder={t('accrual.descriptionPlaceholder')}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>

      {error && <p className="text-sm text-destructive">{error.message}</p>}
      {!ready && (party || amount) && <p className="text-xs text-muted-foreground">{t('accrual.needAll')}</p>}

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
          {pending ? t('common:actions.saving') : t('common:actions.save')}
        </Button>
      </DialogFooter>
    </form>
  )
}
