import { useEffect, useState, type ReactNode } from 'react'
import { MessageCircle, Sparkles } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useLive } from '@/components/LiveAssist/LiveContext'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet'
import { BookScopeProvider } from '@/context/BookScopeContext'
import { useAssistantEnabled } from '@/hooks/assistant/useAssistantEnabled'
import { OPEN_CHAT_EVENT, useFloatingChatState } from '@/lib/floating-chat'
import { cn } from '@/lib/utils'
import { FloatingChatBody } from './FloatingChatBody'
import { ReachCard } from './ReachCard'
import type { Draft } from './floating-chat-draft'

/**
 * Opens the floating chat from anywhere ("Ask AI" on the balance sheet…), with `text`
 * already in its message box for the customer to edit and send. step2 (2026-11-09):
 * `dictate` opens it with the mic already recording.
 */
// eslint-disable-next-line react-refresh/only-export-components
export function openFloatingChat(text?: string, options?: { dictate?: boolean }) {
  window.dispatchEvent(new CustomEvent(OPEN_CHAT_EVENT, { detail: { text, dictate: options?.dictate } }))
}

/**
 * step8: the AI chat, one click away on every dashboard page — a round button pinned to the
 * bottom-right corner that opens the chat in a side sheet, without leaving the page. It
 * talks to the book the page has open (`useFloatingChatBook`), else the default book.
 * step2 (2026-11-09): the bubble says "AI" and flips over every few seconds; hovering it
 * (tapping, on a phone) shows every way to reach the AI — `ReachCard`. 2026-11-10: a click
 * shows the same card too; the chat opens from the card.
 */
export function FloatingChat() {
  const { t } = useTranslation(['assistant', 'common'])
  const enabled = useAssistantEnabled()
  const { scope, hidden } = useFloatingChatState()
  const [open, setOpen] = useState(false)
  const [card, setCard] = useState(false)
  const [draft, setDraft] = useState<Draft>({ text: '', n: 0, dictate: false })
  const live = useLive()

  useEffect(() => {
    const onOpen = (e: Event) => {
      const detail = (e as CustomEvent<{ text?: string; dictate?: boolean } | undefined>).detail
      setDraft((d) => ({ text: detail?.text ?? '', n: d.n + 1, dictate: !!detail?.dictate }))
      setCard(false)
      setOpen(true)
    }
    window.addEventListener(OPEN_CHAT_EVENT, onOpen)
    return () => window.removeEventListener(OPEN_CHAT_EVENT, onOpen)
  }, [])

  if (!enabled) return null
  const book = (children: ReactNode) => (
    <BookScopeProvider
      key={scope ? `${scope.bookId}:${scope.companyId}` : 'default'}
      bookId={scope?.bookId ?? null}
      companyId={scope?.companyId ?? null}
    >
      {children}
    </BookScopeProvider>
  )
  const startChat = (dictate: boolean) => {
    setDraft((d) => ({ text: '', n: d.n + 1, dictate }))
    setCard(false)
    setOpen(true)
  }

  return (
    <>
      {!hidden && !open && (
        <Popover open={card} onOpenChange={setCard}>
          <PopoverTrigger
            openOnHover
            delay={120}
            closeDelay={250}
            aria-label={t('floating.openLabel')}
            className="group fixed right-4 bottom-4 z-40 size-16 rounded-full [perspective:600px] focus-visible:outline-none sm:right-6 sm:bottom-6"
          >
            {/* The ripple behind the bubble, in step with the flip. */}
            <span
              aria-hidden
              className="absolute inset-0 rounded-full bg-[#3BBFB4] opacity-0 motion-safe:animate-ai-ripple"
            />
            <span
              className={cn(
                'relative block size-full rounded-full transition-transform duration-300 [transform-style:preserve-3d] group-hover:scale-105 motion-safe:animate-ai-flip',
                card && 'scale-105 [animation-play-state:paused]',
              )}
            >
              <span className="absolute inset-0 flex flex-col items-center justify-center rounded-full bg-gradient-to-br from-[#47c4bc] to-[#169f96] text-white shadow-lg ring-4 ring-white/70 [backface-visibility:hidden]">
                <span className="text-xl leading-none font-extrabold tracking-tight">AI</span>
                <Sparkles className="mt-0.5 size-3.5 opacity-90" />
              </span>
              <span className="absolute inset-0 flex items-center justify-center rounded-full bg-gradient-to-br from-[#0B1C2C] to-[#12384a] text-white shadow-lg ring-4 ring-white/70 [backface-visibility:hidden] [transform:rotateY(180deg)]">
                <MessageCircle className="size-6" />
              </span>
            </span>
          </PopoverTrigger>
          <PopoverContent side="top" align="end" sideOffset={10} className="w-80 gap-0 overflow-hidden rounded-xl p-0">
            {book(
              <ReachCard
                onChat={startChat}
                onLive={() => {
                  setCard(false)
                  live.open()
                }}
              />,
            )}
          </PopoverContent>
        </Popover>
      )}
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="right" className="w-full gap-3 p-0 sm:max-w-md data-[side=right]:w-full data-[side=right]:sm:max-w-md">
          <div className="px-4 pt-4">
            <SheetTitle className="flex items-center gap-1.5 text-base text-[#0B1C2C]">
              <Sparkles className="size-4 text-brand" /> {t('floating.sheetTitle')}
            </SheetTitle>
          </div>
          {open && book(<FloatingChatBody draft={draft} />)}
        </SheetContent>
      </Sheet>
    </>
  )
}
