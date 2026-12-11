import { useState } from 'react'
import { Loader2, Mic, MonitorUp, MousePointer2, Phone, Video } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { LiveVoice } from '@/api/live'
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
import { VoiceChoice } from './VoiceChoice'

/**
 * 2026-12-08: before live assistance starts, the customer is told what is shared (this tab,
 * the mouse, their voice), what the assistant may do, and that it is recorded. The Start
 * button is the click the browser needs to ask for the tab.
 * 2026-12-11: they choose how to talk — this computer (default) or a phone call we place.
 */
export function LiveConsentDialog({
  open,
  onOpenChange,
  starting,
  error,
  onStart,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  starting: boolean
  error: string | null
  onStart: (voice: LiveVoice) => void
}) {
  const { t } = useTranslation(['assistant', 'common'])
  const [voice, setVoice] = useState<LiveVoice>('WEB')
  const phone = voice === 'PHONE'
  const points = [
    { icon: MonitorUp, text: t('live.consentScreen') },
    phone ? { icon: Phone, text: t('live.consentVoicePhone') } : { icon: Mic, text: t('live.consentVoice') },
    { icon: MousePointer2, text: t('live.consentPointer') },
    { icon: Video, text: t('live.consentRecord') },
  ]
  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        if (starting) return
        onOpenChange(o)
        // Every time it opens, this computer is the default.
        if (!o) setVoice('WEB')
      }}
    >
      <DialogContent data-live-ignore>
        <DialogHeader>
          <DialogTitle>{t('live.consentTitle')}</DialogTitle>
          <DialogDescription>{t('live.consentIntro')}</DialogDescription>
        </DialogHeader>
        <ul className="flex flex-col gap-2.5">
          {points.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-start gap-2.5 text-sm text-[#0B1C2C]">
              <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-brand/10 text-brand">
                <Icon className="size-3.5" />
              </span>
              {text}
            </li>
          ))}
        </ul>
        <VoiceChoice value={voice} onChange={setVoice} disabled={starting} />
        {starting && (
          <p className="text-sm text-muted-foreground">{phone ? t('live.chooseTabPhone') : t('live.chooseTab')}</p>
        )}
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <DialogFooter>
          <DialogClose render={<Button type="button" variant="outline" disabled={starting} />}>
            {t('common:actions.cancel')}
          </DialogClose>
          <Button type="button" onClick={() => onStart(voice)} disabled={starting} className="bg-brand text-white hover:bg-brand/85">
            {starting ? <Loader2 className="size-4 animate-spin" /> : <MonitorUp className="size-4" />}
            {starting ? t('live.starting') : t('live.start')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
