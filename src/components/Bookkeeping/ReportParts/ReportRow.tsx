import { type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { AccountStatementError, ReportLine } from '@/api/bookkeeping/reports'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { money } from '@/lib/money'
import { cn } from '@/lib/utils'
import { ForeignAmount } from '../ForeignAmount'
import { dragProps, useAccountDrop } from '../account-move'
import { InlineRename } from '../InlineRename'
import { AccountNote } from './AccountNote'
import { ByName } from './ByName'
import type { AccountStartNote } from './types'

export function ReportRow({
  label,
  amount,
  strong,
  className,
  onClick,
  byName,
  drag,
  action,
  foreign,
  note,
  errors,
  merge,
  rename,
}: {
  label: string
  amount: number
  /** A small line under the label (a statement account's start dates); `warn` = red. */
  note?: AccountStartNote
  /** step9: a statement account's open statement errors, listed under the label. */
  errors?: AccountStatementError[]
  /** A foreign statement account: the amount before conversion, shown small underneath. */
  foreign?: { currency: string; amount: number }
  strong?: boolean
  className?: string
  /** Opens the account's ledger. */
  onClick?: () => void
  /** Shown on hover: the line's total per payee. */
  byName?: ReportLine[]
  drag?: ReturnType<typeof dragProps>
  /** A small button at the end of the row (e.g. "Move to…"). */
  action?: ReactNode
  /** step8: this row takes another account dropped on it — merged into this one. */
  merge?: { bank: boolean; onMerge: (from: string) => void }
  /** step2: a pencil beside the name renames the account in place. */
  rename?: (to: string) => Promise<unknown>
}) {
  const { t } = useTranslation(['books', 'common'])
  const drop = useAccountDrop(label, merge?.bank ?? false, merge?.onMerge)
  const body = (
    <>
      {note || errors?.length ? (
        <span className="flex min-w-0 flex-col">
          <span className="truncate">{label}</span>
          <AccountNote note={note} errors={errors} />
        </span>
      ) : (
        <span className="min-w-0 truncate">{label}</span>
      )}
      <span className={cn('ml-auto shrink-0 text-right tabular-nums', amount < 0 && 'text-red-600')}>
        {money(amount)}
        <ForeignAmount currency={foreign?.currency} amount={foreign?.amount} />
      </span>
    </>
  )
  const rowClass = cn(
    'group flex items-center gap-2 py-1.5 text-sm',
    strong ? 'border-t font-semibold text-[#0B1C2C]' : 'pl-3 text-[#0B1C2C]/90',
    (onClick || drag) && 'rounded-md -mx-1 px-1 pl-4 hover:bg-muted/60',
    drag && 'cursor-grab active:cursor-grabbing',
    drop.over && 'bg-brand/10 ring-2 ring-brand/40',
    className,
  )
  const button = onClick ? (
    <button
      type="button"
      onClick={onClick}
      title={byName?.length ? undefined : t('reports.seeTransactions')}
      className="flex min-w-0 flex-1 items-baseline gap-4 text-left hover:text-brand"
    >
      {body}
    </button>
  ) : (
    <span className="flex min-w-0 flex-1 items-baseline gap-4">{body}</span>
  )
  const main =
    byName?.length && onClick ? (
      <Tooltip>
        <TooltipTrigger
          render={<div className="flex min-w-0 flex-1" />}
          delay={150}
        >
          {button}
        </TooltipTrigger>
        <TooltipContent side="right" align="start" className="block max-w-none">
          <ByName lines={byName} />
        </TooltipContent>
      </Tooltip>
    ) : (
      button
    )
  return (
    <div className={rowClass} {...drag} {...drop.props}>
      {rename ? (
        <InlineRename value={label} onSave={rename} label={t('statements.renameAccount', { name: label })} className="flex-1">
          {main}
        </InlineRename>
      ) : (
        main
      )}
      {action}
    </div>
  )
}
