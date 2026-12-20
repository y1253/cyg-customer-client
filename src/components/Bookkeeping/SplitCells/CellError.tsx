import i18n from '@/i18n'

/**
 * step2 (2026-11-15): a split is edited right in its ledger row. Each cell
 * saves on its own (`PATCH transactions/:id/split`); the server refuses splits that add up
 * to more than the transaction, and the error shows under the cell.
 */

const errorText = (e: unknown) => (e instanceof Error ? e.message : i18n.t('ledger:cells.couldNotSave'))

export function CellError({ error }: { error: unknown }) {
  if (!error) return null
  return <span className="mt-1 block text-[11px] leading-tight font-normal text-red-600">{errorText(error)}</span>
}
