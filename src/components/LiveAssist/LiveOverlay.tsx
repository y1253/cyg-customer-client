import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { CheckCircle2, Mic, MicOff, MousePointer2, Phone, PhoneOff, Radio, Square } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

/** Where the agent's pointer is: on an element, pointing or highlighting it. */
export type AgentMark = { kind: 'point' | 'highlight'; el: HTMLElement; n: number }

type Rect = { x: number; y: number; w: number; h: number }

/** Follows an element on screen (it may scroll or move) while the mark is shown. */
function useRect(mark: AgentMark | null): Rect | null {
  const [seen, setSeen] = useState<{ n: number; rect: Rect | null } | null>(null)
  useEffect(() => {
    if (!mark) return
    let frame = 0
    const tick = () => {
      const r = mark.el.isConnected ? mark.el.getBoundingClientRect() : null
      setSeen((old) =>
        old?.n === mark.n &&
        old.rect?.x === r?.left &&
        old.rect?.y === r?.top &&
        old.rect?.w === r?.width &&
        old.rect?.h === r?.height
          ? old
          : { n: mark.n, rect: r && { x: r.left, y: r.top, w: r.width, h: r.height } },
      )
      if (r) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [mark])
  return mark && seen?.n === mark.n ? seen.rect : null
}

function elapsed(since: number): string {
  const s = Math.max(0, Math.floor((Date.now() - since) / 1000))
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
}

/**
 * 2026-12-08: what live assistance draws over every page — a glowing ring around the whole
 * window while the tab is shared, the bar on top (time, mute, stop), the agent's own
 * pointer and highlight. All of it sits in a portal marked
 * `data-live-ignore`, so the agent never lists or clicks its own controls.
 */
export function LiveOverlay({
  live,
  recording = false,
  phone = null,
  startedAt,
  muted,
  onMute,
  onStop,
  mark,
  notice,
}: {
  live: boolean
  /** 2026-12-09: a screen recording from the bug button — no AI: a red ring, no agent pointer. */
  recording?: boolean
  /** 2026-12-11: the voice is on a phone call — where it stands (null = this computer's mic). */
  phone?: 'ringing' | 'answered' | 'no-answer' | null
  startedAt: number | null
  muted: boolean
  onMute: () => void
  onStop: () => void
  mark: AgentMark | null
  notice: string | null
}) {
  const { t } = useTranslation('assistant')
  const rect = useRect(live ? mark : null)
  const [, tick] = useState(0)
  // The clock in the bar.
  useEffect(() => {
    if (!live) return
    const id = setInterval(() => tick((n) => n + 1), 1000)
    return () => clearInterval(id)
  }, [live])
  // A highlight fades after a few seconds; the pointer stays until the next command.
  const [faded, setFaded] = useState<number | null>(null)
  useEffect(() => {
    if (mark?.kind !== 'highlight') return
    const id = setTimeout(() => setFaded(mark.n), 5000)
    return () => clearTimeout(id)
  }, [mark])
  const showHighlight = rect && mark && (mark.kind === 'highlight' ? faded !== mark.n : true)

  if (!live && !notice) return null

  return createPortal(
    <div data-live-ignore>
      {live && (
        <>
          {/* The ring: everything inside it is what the assistant sees. */}
          <div
            aria-hidden
            className={cn(
              'pointer-events-none fixed inset-0 z-[9998] rounded-[10px] border-4 motion-safe:animate-pulse',
              recording
                ? 'border-red-500 shadow-[inset_0_0_24px_rgba(239,68,68,0.45)]'
                : 'border-[#3BBFB4] shadow-[inset_0_0_24px_rgba(59,191,180,0.55),0_0_0_9999px_rgba(0,0,0,0)]',
            )}
          />

          <div
            className={cn(
              'fixed top-2 left-1/2 z-[9999] flex -translate-x-1/2 items-center gap-2 rounded-full bg-[#0B1C2C] py-1.5 pr-1.5 pl-3.5 text-sm text-white shadow-xl ring-2',
              recording ? 'ring-red-500' : 'ring-[#3BBFB4]',
            )}
          >
            {recording ? (
              <span className="size-2.5 rounded-full bg-red-500 motion-safe:animate-pulse" />
            ) : (
              <Radio className="size-4 text-[#47c4bc] motion-safe:animate-pulse" />
            )}
            <span className="hidden font-medium sm:inline">{recording ? t('live.recordBar') : t('live.bar')}</span>
            {startedAt && <span className="tabular-nums text-white/70">{elapsed(startedAt)}</span>}
            {phone ? (
              <span
                className={cn(
                  'flex items-center gap-1 rounded-full px-2 py-0.5 text-xs',
                  phone === 'no-answer' ? 'bg-amber-400/20 text-amber-200' : 'bg-white/10 text-white/80',
                )}
              >
                {phone === 'no-answer' ? (
                  <PhoneOff className="size-3.5" />
                ) : (
                  <Phone className={cn('size-3.5', phone === 'ringing' && 'motion-safe:animate-pulse')} />
                )}
                {phone === 'ringing'
                  ? t('live.phoneRinging')
                  : phone === 'answered'
                    ? t('live.phoneOn')
                    : t('live.phoneNoAnswer')}
              </span>
            ) : (
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={onMute}
                className="h-7 rounded-full px-2 text-white hover:bg-white/10 hover:text-white"
                title={muted ? t('live.unmute') : t('live.mute')}
              >
                {muted ? <MicOff className="size-4 text-red-300" /> : <Mic className="size-4" />}
              </Button>
            )}
            <Button
              type="button"
              size="sm"
              onClick={onStop}
              className="h-7 gap-1 rounded-full bg-red-500 px-3 text-white hover:bg-red-600"
            >
              <Square className="size-3 fill-current" /> {t('live.stop')}
            </Button>
          </div>

          {!recording && showHighlight && rect && (
            <div
              aria-hidden
              className={cn(
                'pointer-events-none fixed z-[9997] rounded-lg transition-all duration-300',
                mark.kind === 'highlight'
                  ? 'ring-4 ring-amber-400 shadow-[0_0_0_6px_rgba(251,191,36,0.35)] motion-safe:animate-pulse'
                  : 'ring-2 ring-[#3BBFB4]/70',
              )}
              style={{ left: rect.x - 4, top: rect.y - 4, width: rect.w + 8, height: rect.h + 8 }}
            />
          )}

          {!recording && rect && mark && (
            <div
              aria-hidden
              className="pointer-events-none fixed z-[9999] transition-all duration-500 ease-out"
              style={{ left: rect.x + rect.w / 2, top: rect.y + rect.h / 2 }}
            >
              <MousePointer2 className="size-7 -rotate-12 fill-[#3BBFB4] text-[#0B1C2C] drop-shadow-lg" />
              <span className="ml-5 inline-block rounded-full bg-[#3BBFB4] px-2 py-0.5 text-xs font-semibold text-white shadow">
                {t('live.agent')}
              </span>
            </div>
          )}

        </>
      )}

      {!live && notice && (
        <div
          role="status"
          className="fixed bottom-24 left-1/2 z-[9999] flex -translate-x-1/2 items-center gap-2 rounded-full bg-[#0B1C2C] px-4 py-2 text-sm text-white shadow-xl"
        >
          <CheckCircle2 className="size-4 text-[#47c4bc]" /> {notice}
        </div>
      )}
    </div>,
    document.body,
  )
}
