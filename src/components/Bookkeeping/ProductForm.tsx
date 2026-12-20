import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { Product } from '@/api/bookkeeping/products'
import { Button } from '@/components/ui/button'
import { DialogClose, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { useCreateAccount } from '@/hooks/useCreateAccount'
import { useSaveProductRule } from '@/hooks/products/useSaveProductRule'
import { NEW_CATEGORY, categoryChoice, choiceReady, resolveChoice } from '@/lib/categoryChoice'
import { currentLocale } from '@/i18n'
import { CategoryField } from './CategoryField'
import { ErrorText } from '@/components/common/ErrorText'

/** Choose the item's category. Always saved to the account (existing rows + every later receipt). */
export function ProductForm({ product, onDone }: { product: Product; onDone: () => void }) {
  const { t } = useTranslation(['names', 'common'])
  const create = useCreateAccount()
  const save = useSaveProductRule()
  const [choice, setChoice] = useState(categoryChoice(product.category))
  const changed =
    choiceReady(choice) &&
    (choice.category === NEW_CATEGORY || choice.category !== product.category || product.source !== 'rule')
  const pending = create.isPending || save.isPending
  const error = create.error ?? save.error

  const submit = async () => {
    if (!changed || pending) return
    const category = await resolveChoice(choice, create)
    if (!category) return
    save.mutate({ itemKey: product.itemKey, category }, { onSuccess: onDone })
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
        <DialogTitle>{product.name}</DialogTitle>
        <DialogDescription>
          {t('products.onReceipts', { count: product.rows, n: product.rows.toLocaleString(currentLocale()) })}
          {product.suggested && t('products.aiChose', { category: product.suggested })}
        </DialogDescription>
      </DialogHeader>

      <div className="flex flex-col gap-1.5">
        <Label>{t('products.category')}</Label>
        <CategoryField value={choice} onChange={setChoice} />
        <p className="text-xs text-muted-foreground">
          {t('products.help')}
        </p>
      </div>

      <ErrorText error={error} />

      <DialogFooter>
        <DialogClose render={<Button type="button" variant="outline" />}>{t('common:actions.cancel')}</DialogClose>
        <Button type="submit" disabled={!changed || pending} className="bg-brand text-white hover:bg-brand/85">
          {pending ? t('common:actions.saving') : t('common:actions.save')}
        </Button>
      </DialogFooter>
    </form>
  )
}
