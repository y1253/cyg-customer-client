import { currentLocale } from '@/i18n'
import { type ChannelSummary } from '@/api/communications'
import { cn } from '@/lib/utils'
import { channelInfo } from './channels'

/** "Today 3:04 PM", "Oct 12", "Oct 12, 2025" — for the channel list. */
function fmtShort(iso: string): string {
  const d = new Date(iso)
  const now = new Date()
  if (d.toDateString() === now.toDateString())
    return d.toLocaleTimeString(currentLocale(), { hour: 'numeric', minute: '2-digit' })
  return d.toLocaleDateString(currentLocale(), {
    month: 'short',
    day: 'numeric',
    ...(d.getFullYear() !== now.getFullYear() && { year: 'numeric' }),
  })
}

export function ChannelRow({ c, active, onClick }: { c: ChannelSummary; active: boolean; onClick: () => void }) {
  const { label, icon: Icon, empty } = channelInfo(c.channel)
  return (
    <li>
      <button
        type="button"
        onClick={onClick}
        className={cn(
          'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors',
          active ? 'bg-brand/10' : 'hover:bg-muted/60',
        )}
      >
        <span
          className={cn(
            'flex size-10 shrink-0 items-center justify-center rounded-full',
            c.lastAt ? 'bg-[#3BBFB4]/15 text-[#1f8f86]' : 'bg-muted text-muted-foreground',
          )}
        >
          <Icon className="size-5" />
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="flex items-baseline justify-between gap-2">
            <span className="truncate text-sm font-semibold text-[#0B1C2C]">{label}</span>
            {c.lastAt && <span className="shrink-0 text-[11px] text-muted-foreground">{fmtShort(c.lastAt)}</span>}
          </span>
          <span className="truncate text-xs text-muted-foreground">{c.preview ?? empty}</span>
        </span>
      </button>
    </li>
  )
}
