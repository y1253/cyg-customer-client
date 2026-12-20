import { ArrowRightLeft } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { AccountType } from '@/api/bookkeeping/reports'
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { ALL, SHEET, sectionLabel } from './account-move'

/** "Move to…" — the same move as dragging, for touch screens and keyboards. */
export function AccountMoveMenu({
  account,
  current,
  bank,
  moved,
  onMove,
}: {
  account: string
  current: AccountType
  bank: boolean
  /** The customer already moved it — offer to put it back. */
  moved?: boolean
  onMove: (account: string, type: AccountType | null) => void
}) {
  const { t } = useTranslation(['books', 'common'])
  const targets = (bank ? SHEET : ALL).filter((s) => s !== current)
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        onClick={(e) => e.stopPropagation()}
        title={t('reports.moveSection')}
        className="inline-flex size-6 shrink-0 items-center justify-center rounded-md text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 hover:bg-black/5 hover:text-foreground focus-visible:opacity-100 data-[popup-open]:opacity-100 [@media(hover:none)]:opacity-100"
      >
        <ArrowRightLeft className="size-3.5" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48" onClick={(e) => e.stopPropagation()}>
        {/* base-ui throws when a GroupLabel (DropdownMenuLabel) is not inside a Group. */}
        <DropdownMenuGroup>
          <DropdownMenuLabel>{t('reports.moveTo', { account })}</DropdownMenuLabel>
          {targets.map((s) => (
            <DropdownMenuItem key={s} onClick={() => onMove(account, s)}>
              {sectionLabel(s)}
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
        {moved && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => onMove(account, null)}>{t('reports.putBack')}</DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
