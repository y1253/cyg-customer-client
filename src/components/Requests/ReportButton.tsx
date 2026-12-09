import { useState } from 'react'
import { Bug, ChevronRight, Lightbulb, ListChecks } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { INCOMPLETE, type FeatureType } from '@/api/featureRequests'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { useAssistantEnabled } from '@/hooks/useAssistant'
import { useFeatureRequests } from '@/hooks/useFeatureRequests'
import { cn } from '@/lib/utils'
import { ReportDialog } from './ReportDialog'

/**
 * 2026-12-09: the bug button, beside the paperclip on every dashboard page. Its badge is the
 * customer's requests not complete yet (Submitted / Viewed / Planned); it opens "Report a
 * bug", "Suggest a feature" (typed, or a screen recording with their voice) and their list
 * on Building together.
 */
export function ReportButton() {
  const { t } = useTranslation(['dashboard', 'common'])
  const navigate = useNavigate()
  const requests = useFeatureRequests()
  const open = (requests.data ?? []).filter((r) => INCOMPLETE.includes(r.status)).length
  const [menu, setMenu] = useState(false)
  const [report, setReport] = useState<FeatureType | null>(null)
  // Left of the paperclip, which sits beside the AI bubble (or in the corner without it).
  const beside = useAssistantEnabled()

  const pick = (type: FeatureType) => {
    setMenu(false)
    setReport(type)
  }

  return (
    <>
      <Popover open={menu} onOpenChange={setMenu}>
        <PopoverTrigger
          openOnHover
          delay={120}
          closeDelay={250}
          aria-label={t('requests.report.button')}
          className={cn(
            'fixed z-40 flex size-12 items-center justify-center rounded-full bg-white text-[#0B1C2C] shadow-lg ring-1 ring-black/10 transition-transform hover:scale-105 focus-visible:outline-none',
            beside
              ? 'right-[9.5rem] bottom-6 sm:right-[10.5rem] sm:bottom-8'
              : 'right-20 bottom-4 sm:right-[5.5rem] sm:bottom-6',
            menu && 'scale-105',
          )}
        >
          <Bug className="size-5" />
          {open > 0 && (
            <span className="absolute -top-1 -right-1 min-w-5 rounded-full bg-red-600 px-1 text-center text-[11px] leading-5 font-semibold text-white tabular-nums ring-2 ring-white">
              {open > 99 ? '99+' : open}
            </span>
          )}
        </PopoverTrigger>
        <PopoverContent side="top" align="end" sideOffset={10} className="w-72 gap-0 overflow-hidden rounded-xl p-0">
          <div className="rounded-t-xl bg-gradient-to-br from-[#0B1C2C] to-[#12384a] px-4 py-3 text-white">
            <p className="flex items-center gap-1.5 text-sm font-semibold">
              <Bug className="size-4 text-[#47c4bc]" /> {t('requests.report.button')}
            </p>
          </div>
          <div className="flex flex-col p-1.5">
            <MenuRow icon={<Bug className="size-4 text-red-600" />} label={t('requests.report.bug')} onClick={() => pick('BUG')} />
            <MenuRow
              icon={<Lightbulb className="size-4 text-amber-500" />}
              label={t('requests.report.feature')}
              onClick={() => pick('FEATURE')}
            />
            <div className="my-1 h-px bg-border" />
            <MenuRow
              icon={<ListChecks className="size-4 text-brand" />}
              label={open ? t('requests.report.mineOpen', { count: open }) : t('requests.report.mine')}
              onClick={() => {
                setMenu(false)
                navigate('/dashboard/building-together')
              }}
            />
          </div>
        </PopoverContent>
      </Popover>
      <ReportDialog open={report !== null} onOpenChange={(o) => !o && setReport(null)} type={report ?? 'BUG'} />
    </>
  )
}

function MenuRow({ icon, label, onClick }: { icon: React.ReactNode; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm font-medium text-[#0B1C2C] hover:bg-muted"
    >
      {icon}
      <span className="flex-1">{label}</span>
      <ChevronRight className="size-4 text-muted-foreground" />
    </button>
  )
}
