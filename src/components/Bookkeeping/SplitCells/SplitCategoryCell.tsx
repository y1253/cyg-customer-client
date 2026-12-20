import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { LedgerTransaction } from '@/api/bookkeeping/ledger'
import type { SplitEdit } from '@/api/bookkeeping/splits'
import { Button } from '@/components/ui/button'
import { useCreateAccount } from '@/hooks/useCreateAccount'
import { useNames } from '@/hooks/useNames'
import { useEditSplit } from '@/hooks/splits/useEditSplit'
import { categoryChoice, choiceReady, NEW_CATEGORY, resolveChoice } from '@/lib/categoryChoice'
import { CategoryField } from '../CategoryField'
import { CellError } from './CellError'
import { ScopeStrip } from './ScopeStrip'

/**
 * The split's category, picked in place. Another category than the name's asks: for ALL
 * the name's rows (the transaction too), or only this split — under the sub-name
 * "<name> - <category>", still counted under the name.
 */
export function SplitCategoryCell({ t }: { t: LedgerTransaction }) {
  const { t: tr } = useTranslation(['ledger', 'common'])
  const edit = useEditSplit()
  const create = useCreateAccount()
  const names = useNames()
  const [editing, setEditing] = useState(false)
  const [choice, setChoice] = useState(categoryChoice(t.offsetAccount))
  const owner = t.name ?? ''
  const ownCategory = names.data?.names.find((n) => !n.unclarified && n.name.toLowerCase() === owner.toLowerCase())?.category
  const close = () => {
    setEditing(false)
    setChoice(categoryChoice(t.offsetAccount))
  }
  const save = async (categoryScope?: SplitEdit['categoryScope']) => {
    const category = await resolveChoice(choice, create)
    if (!category) return
    edit.mutate({ id: t.id, values: { category, categoryScope } }, { onSuccess: close })
  }
  const picked = choiceReady(choice) && choice.category !== t.offsetAccount
  // The name's own category (or no name) needs no question.
  const plain = !owner || (!!ownCategory && choice.category === ownCategory)
  if (!editing) {
    return (
      <span className="flex flex-col items-start">
        <button
          type="button"
          onClick={() => setEditing(true)}
          title={tr('cells.changeSplitCategory')}
          className="inline-flex max-w-full truncate rounded-md bg-brand/10 px-2 py-0.5 text-xs font-medium text-brand ring-brand/40 hover:bg-brand/15 hover:ring-1"
        >
          {t.offsetAccount}
        </button>
        <CellError error={edit.error ?? create.error} />
      </span>
    )
  }
  return (
    <span className="flex flex-col font-normal">
      <CategoryField value={choice} onChange={setChoice} />
      {picked ? (
        <ScopeStrip onCancel={close}>
          {plain ? (
            <Button type="button" size="xs" className="self-start" disabled={edit.isPending} onClick={() => void save()}>
              {tr('common:actions.save')}
            </Button>
          ) : (
            <>
              <span>{tr('cells.putItIn', { category: choice.category === NEW_CATEGORY ? choice.newName : choice.category })}</span>
              <span className="flex flex-col gap-1">
                <Button
                  type="button"
                  size="xs"
                  variant="outline"
                  className="h-auto justify-start py-1 text-left whitespace-normal"
                  disabled={edit.isPending}
                  onClick={() => void save('ALL')}
                >
                  {tr('cells.allRowsToo', { name: owner })}
                </Button>
                <Button
                  type="button"
                  size="xs"
                  className="h-auto justify-start py-1 text-left whitespace-normal"
                  disabled={edit.isPending}
                  onClick={() => void save('SUB')}
                >
                  {tr('cells.onlyThisAs', {
                    sub: `${owner} - ${choice.category === NEW_CATEGORY ? choice.newName : choice.category}`,
                  })}
                </Button>
              </span>
            </>
          )}
        </ScopeStrip>
      ) : (
        <button type="button" onClick={close} className="mt-1 self-start text-[11px] text-muted-foreground hover:underline">
          {tr('common:actions.cancel')}
        </button>
      )}
      <CellError error={edit.error ?? create.error} />
    </span>
  )
}
