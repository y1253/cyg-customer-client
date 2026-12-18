import { useState, type FormEvent } from 'react'
import { Bug, Lightbulb, Loader2, MonitorPlay, PencilLine } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { FeatureType } from '@/api/featureRequests'
import type { LiveVoice } from '@/api/live'
import { DictateButton } from '@/components/Assistant/DictateButton'
import { useLive } from '@/components/LiveAssist/LiveContext'
import { VoiceChoice } from '@/components/LiveAssist/VoiceChoice'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useAssistantEnabled } from '@/hooks/useAssistant'
import { useCreateFeatureRequest } from '@/hooks/useFeatureRequests'
import { acceptRequestFiles } from '@/lib/request-files'
import { cn } from '@/lib/utils'
import { NewRequestFiles } from './RequestFiles'

type Way = 'describe' | 'record'

/**
 * 2026-12-09: report a bug or suggest a feature — from the bug button or Building together.
 * Two ways: DESCRIBE it (a typed request), or RECORD the screen — this tab, the mouse and
 * their voice, no AI (`useLive().startRecording`); the request is filed when it stops.
 * 2026-12-11: the voice can come from a phone call instead ("Recording started" on the phone).
 * 2026-12-13: a described request can carry files (documents, pictures …), sent with it.
 */
export function ReportDialog({
  open,
  onOpenChange,
  type,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Preset from the menu; the customer can switch it. */
  type: FeatureType
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        {open && <ReportForm initialType={type} onDone={() => onOpenChange(false)} />}
      </DialogContent>
    </Dialog>
  )
}

function ReportForm({ initialType, onDone }: { initialType: FeatureType; onDone: () => void }) {
  const { t } = useTranslation(['dashboard', 'common'])
  const live = useLive()
  const create = useCreateFeatureRequest()
  const assistantOn = useAssistantEnabled()
  const [type, setType] = useState<FeatureType>(initialType)
  const [way, setWay] = useState<Way | null>(null)
  const [summary, setSummary] = useState('')
  const [details, setDetails] = useState('')
  const [files, setFiles] = useState<File[]>([])
  const [recordError, setRecordError] = useState<string | null>(null)
  const [voice, setVoice] = useState<LiveVoice>('WEB')
  const [dictating, setDictating] = useState(false)
  const bug = type === 'BUG'

  const send = (e: FormEvent) => {
    e.preventDefault()
    // A dictation still being written up would land after the dialog closed — wait for it.
    if (!summary.trim() || dictating) return
    create.mutate(
      { summary: summary.trim(), request: details.trim() || undefined, type, files },
      { onSuccess: onDone },
    )
  }

  // Straight from the click: the browser only shares a tab inside the user's gesture.
  const record = () => {
    setRecordError(null)
    void live
      .startRecording({ type, summary: summary.trim() || undefined, details: details.trim() || undefined, voice })
      .then((error) => (error ? setRecordError(error) : onDone()))
  }
  const starting = live.phase === 'starting' && live.mode === 'record'

  return (
    <>
      <DialogHeader>
        <DialogTitle>{bug ? t('requests.report.bugTitle') : t('requests.report.featureTitle')}</DialogTitle>
        <DialogDescription>{t('requests.report.intro')}</DialogDescription>
      </DialogHeader>

      <div className="grid grid-cols-2 gap-1 rounded-lg bg-muted p-1">
        {(['BUG', 'FEATURE'] as const).map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => setType(k)}
            className={cn(
              'flex items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors',
              type === k && 'bg-white text-[#0B1C2C] shadow-sm',
            )}
          >
            {k === 'BUG' ? <Bug className="size-4" /> : <Lightbulb className="size-4" />}
            {k === 'BUG' ? t('requests.report.bug') : t('requests.report.feature')}
          </button>
        ))}
      </div>

      {!way ? (
        <div className="grid gap-2 sm:grid-cols-2">
          <WayCard
            icon={<PencilLine className="size-5" />}
            title={t('requests.report.describe')}
            hint={t('requests.report.describeHint')}
            onClick={() => setWay('describe')}
          />
          <WayCard
            icon={<MonitorPlay className="size-5" />}
            title={t('requests.report.record')}
            hint={t('requests.report.recordHint')}
            onClick={() => setWay('record')}
          />
        </div>
      ) : way === 'describe' ? (
        <form onSubmit={send} className="contents">
          <div className="grid gap-4">
            <div className="grid gap-1.5">
              <Label htmlFor="report-summary">{bug ? t('requests.report.bugWhat') : t('requests.what')}</Label>
              <Input
                id="report-summary"
                autoFocus
                maxLength={200}
                placeholder={bug ? t('requests.report.bugWhatPlaceholder') : t('requests.whatPlaceholder')}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                // 2026-12-18 (request #8): Enter here used to SEND the request (a one-line field in
                // a form), with the details still empty — voice typing's "new line" and a phone's
                // Go key do the same. It moves on to the details; only the Send button sends.
                onKeyDown={(e) => {
                  if (e.key !== 'Enter' || e.nativeEvent.isComposing) return
                  e.preventDefault()
                  document.getElementById('report-details')?.focus()
                }}
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="report-details">{t('requests.details')}</Label>
              <Textarea
                id="report-details"
                rows={4}
                maxLength={4000}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                onPaste={(e) => {
                  // A screenshot pasted into the details is attached, not lost.
                  if (!e.clipboardData.files.length) return
                  e.preventDefault()
                  const picked = acceptRequestFiles(Array.from(e.clipboardData.files), files.length).files
                  if (picked.length) setFiles([...files, ...picked])
                }}
              />
              {/* Say it instead of typing it — the words land in the details (needs the AI on). */}
              {assistantOn && (
                <DictateButton
                  disabled={create.isPending}
                  onBusyChange={setDictating}
                  onText={(text) =>
                    setDetails((c) => (c.trim() ? `${c.trim()} ${text}` : text).slice(0, 4000))
                  }
                />
              )}
            </div>
            <NewRequestFiles files={files} onChange={setFiles} />
            {create.error && (
              <p role="alert" className="text-sm text-destructive">
                {create.error.message}
              </p>
            )}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setWay(null)}>
              {t('requests.report.back')}
            </Button>
            <Button
              type="submit"
              disabled={create.isPending || dictating || !summary.trim()}
              className="bg-brand text-white hover:bg-brand/85"
            >
              {(create.isPending || dictating) && <Loader2 className="size-4 animate-spin" />}
              {dictating ? t('requests.report.dictating') : t('requests.send')}
            </Button>
          </DialogFooter>
        </form>
      ) : (
        <>
          <div className="grid gap-4">
            <div className="grid gap-1.5">
              <Label htmlFor="record-summary">{t('requests.report.recordTitle')}</Label>
              <Input
                id="record-summary"
                autoFocus
                maxLength={200}
                placeholder={t('requests.report.recordTitlePlaceholder')}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
              />
            </div>
            <VoiceChoice value={voice} onChange={setVoice} disabled={starting} />
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-900 ring-1 ring-red-200">
              {voice === 'PHONE' ? t('requests.report.recordNotePhone') : t('requests.report.recordNote')}
            </p>
            {recordError && (
              <p role="alert" className="text-sm text-destructive">
                {recordError}
              </p>
            )}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setWay(null)}>
              {t('requests.report.back')}
            </Button>
            <Button
              type="button"
              onClick={record}
              disabled={starting || !live.connected}
              className="bg-red-600 text-white hover:bg-red-700"
            >
              {starting ? <Loader2 className="size-4 animate-spin" /> : <span className="size-2.5 rounded-full bg-white" />}
              {t('requests.report.recordStart')}
            </Button>
          </DialogFooter>
        </>
      )}
    </>
  )
}

function WayCard({
  icon,
  title,
  hint,
  onClick,
}: {
  icon: React.ReactNode
  title: string
  hint: string
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex flex-col items-start gap-1.5 rounded-xl px-4 py-3.5 text-left ring-1 ring-black/10 transition-colors hover:bg-brand/5 hover:ring-brand/40"
    >
      <span className="flex size-9 items-center justify-center rounded-lg bg-brand/10 text-brand">{icon}</span>
      <span className="font-medium text-[#0B1C2C]">{title}</span>
      <span className="text-xs text-muted-foreground">{hint}</span>
    </button>
  )
}
