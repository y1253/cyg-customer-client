import { useState } from 'react'
import { Split } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { money } from '@/lib/money'

/** Shown on hover: one more split of the row, at $0.00, to fill in place. */
export function SplitButton({
  onClick,
  label,
  disabled,
  ofSplit = false,
}: {
  /** step8 (2026-12-18): how many identical $0.00 rows to add. */
  onClick: (count: number) => void
  label?: string
  disabled?: boolean
  /** step9 (2026-11-17): on a split row the new line is cut from that split. */
  ofSplit?: boolean
}) {
  const { t: tr } = useTranslation(['ledger', 'common'])
  const [open, setOpen] = useState(false)
  const [count, setCount] = useState('1')
  const n = Number(count)
  const ok = Number.isInteger(n) && n >= 1 && n <= 50
  return (
    <Popover
      open={open}
      onOpenChange={(o) => {
        setOpen(o)
        if (o) setCount('1')
      }}
    >
      <PopoverTrigger
        disabled={disabled}
        title={
          ofSplit ? tr('table.splitSplitTitle', { zero: money(0) }) : tr('table.splitTitle', { zero: money(0) })
        }
        className="inline-flex shrink-0 items-center gap-1 rounded-md px-1.5 py-0.5 text-xs font-medium text-brand opacity-0 ring-1 ring-brand/30 transition-opacity group-hover:opacity-100 hover:bg-brand/10 focus-visible:opacity-100 data-[popup-open]:opacity-100 [@media(hover:none)]:opacity-100"
      >
        <Split className="size-3.5" />
        {label ?? tr('table.split')}
      </PopoverTrigger>
      <PopoverContent align="start" className="w-56">
        <form
          className="flex flex-col gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            if (!ok) return
            setOpen(false)
            onClick(n)
          }}
        >
          <Label htmlFor="split-count" className="text-xs">
            {tr('table.splitHowMany')}
          </Label>
          <div className="flex gap-2">
            <Input
              id="split-count"
              type="number"
              inputMode="numeric"
              min={1}
              max={50}
              step={1}
              autoFocus
              value={count}
              onChange={(e) => setCount(e.target.value)}
              className="h-8"
            />
            <Button type="submit" size="sm" disabled={!ok} className="h-8 bg-brand text-white hover:bg-brand/85">
              {tr('table.split')}
            </Button>
          </div>
          <p className="text-[11px] text-muted-foreground">{tr('table.splitHowManyHint', { zero: money(0) })}</p>
        </form>
      </PopoverContent>
    </Popover>
  )
}
