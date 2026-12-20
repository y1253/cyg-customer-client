import { useTranslation } from 'react-i18next'

/**
 * The AI-chosen (offset) account gets a soft chip; the bank account is plain text. With
 * `onEdit`, the chip is a button that opens the editor for the row's category.
 */
export function AccountCell({
  name,
  offset,
  onEdit,
}: {
  name: string
  offset: boolean
  onEdit?: () => void
}) {
  const { t: tr } = useTranslation(['ledger', 'common'])
  if (offset && onEdit) {
    return (
      <button
        type="button"
        onClick={onEdit}
        title={tr('table.changeCategory')}
        className="inline-flex max-w-full truncate rounded-md bg-brand/10 px-2 py-0.5 text-xs font-medium text-brand ring-brand/40 hover:bg-brand/15 hover:ring-1"
      >
        {name}
      </button>
    )
  }
  return offset ? (
    <span className="inline-flex max-w-full truncate rounded-md bg-brand/10 px-2 py-0.5 text-xs font-medium text-brand">
      {name}
    </span>
  ) : (
    <span className="truncate text-sm text-[#0B1C2C]">{name}</span>
  )
}
