import { useEffect, useRef, useState, type ClipboardEvent, type DragEvent, type KeyboardEvent, type ReactNode } from 'react'
import { FileText, Loader2, Paperclip, SendHorizontal, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { AssistantMessage } from '@/api/assistant'
import { ATTACHMENT_ACCEPT, MAX_ATTACHMENT_BYTES, isAcceptedAttachment } from '@/api/attachments'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { optimisticMessage } from '@/lib/assistant'
import i18n from '@/i18n'
import { cn } from '@/lib/utils'
import { DictateButton } from './DictateButton'
import { ErrorText } from '@/components/common/ErrorText'
import { ChatBubble } from './ChatBubble'

/** At most this many files go with one message (the server's limit). */
const MAX_FILES = 10

/**
 * The AI assistant's conversation: messages (with the channel each came in on, warnings and
 * what the AI changed), and a box to write the next one. Enter sends, Shift+Enter is a new
 * line. The message shows at once while the AI thinks; a failed send puts the text back.
 */
export function ChatPanel({
  messages,
  loading,
  onSend,
  empty,
  className,
  placeholder,
  disabled,
  allowFiles,
  initialDraft = '',
  extraAction,
  autoDictate = false,
}: {
  messages: AssistantMessage[]
  loading?: boolean
  /** Resolves when the AI answered (the parent's query then holds both messages). */
  onSend: (text: string, files: File[]) => Promise<unknown>
  empty?: ReactNode
  className?: string
  placeholder?: string
  /** E.g. a text/WhatsApp thread, which is answered over that channel, not here. */
  disabled?: string
  /** step11b: the customer may add files (receipts, cheques, letters…) to a message. */
  allowFiles?: boolean
  /** step8: text already in the box when the panel opens (the floating chat's "Ask AI"). */
  initialDraft?: string
  /** step2: one more button beside the mic — "Call me" in a statement's / file's chat. */
  extraAction?: ReactNode
  /** step2 (2026-11-09): open with the mic already recording (the chat bubble's "Dictate"). */
  autoDictate?: boolean
}) {
  const { t } = useTranslation(['assistant', 'common'])
  const [draft, setDraft] = useState(initialDraft)
  const [files, setFiles] = useState<File[]>([])
  const [pending, setPending] = useState<AssistantMessage | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [dragging, setDragging] = useState(false)
  const end = useRef<HTMLDivElement>(null)
  const picker = useRef<HTMLInputElement>(null)

  useEffect(() => {
    end.current?.scrollIntoView({ block: 'nearest' })
  }, [messages.length, pending])

  /** Adds picked / dropped / pasted files, refusing what the server would refuse. */
  const addFiles = (list: FileList | File[] | null) => {
    if (!allowFiles || !list) return
    const incoming = Array.from(list)
    const ok = incoming.filter((f) => isAcceptedAttachment(f) && f.size <= MAX_ATTACHMENT_BYTES)
    const refused = incoming.length - ok.length
    setFiles((prev) => [...prev, ...ok].slice(0, MAX_FILES))
    setError(
      refused ? i18n.t('assistant:chat.refused', { count: refused }) : null,
    )
  }

  const send = () => {
    const text = draft.trim()
    if ((!text && !files.length) || pending) return
    const sending = files
    setError(null)
    setPending(optimisticMessage(text, new Date(), sending.map((f) => f.name)))
    setDraft('')
    setFiles([])
    onSend(text, sending)
      .catch((e: unknown) => {
        setError(e instanceof Error ? e.message : i18n.t('assistant:chat.couldNotAnswer'))
        setDraft(text)
        setFiles(sending)
      })
      .finally(() => setPending(null))
  }

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    if (!allowFiles) return
    e.preventDefault()
    setDragging(false)
    addFiles(e.dataTransfer.files)
  }
  const onPaste = (e: ClipboardEvent<HTMLTextAreaElement>) => {
    if (allowFiles && e.clipboardData.files.length) {
      e.preventDefault()
      addFiles(e.clipboardData.files)
    }
  }

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault()
      send()
    }
  }

  const shown = pending ? [...messages, pending] : messages
  return (
    <div className={cn('flex min-h-0 flex-col gap-3', className)}>
      <div className="flex min-h-40 flex-1 flex-col gap-2.5 overflow-y-auto rounded-xl bg-muted/30 p-3">
        {loading ? (
          <p className="m-auto flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" /> {t('common:status.loading')}
          </p>
        ) : !shown.length ? (
          <div className="m-auto max-w-sm text-center text-sm text-muted-foreground">{empty}</div>
        ) : (
          shown.map((m) => <ChatBubble key={m.id} m={m} />)
        )}
        {pending && (
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Loader2 className="size-3.5 animate-spin" />
            {pending.files?.length ? t('chat.readingFiles') : t('chat.thinking')}
          </p>
        )}
        <div ref={end} />
      </div>
      {error && <ErrorText>{error}</ErrorText>}
      {disabled ? (
        <p className="rounded-lg bg-muted/50 px-3 py-2 text-xs text-muted-foreground">{disabled}</p>
      ) : (
        <div
          className={cn('flex flex-col gap-2 rounded-xl', dragging && 'ring-2 ring-brand/40')}
          onDragOver={(e) => {
            if (!allowFiles) return
            e.preventDefault()
            setDragging(true)
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
        >
          {files.length > 0 && (
            <ul className="flex flex-wrap gap-1.5">
              {files.map((f, i) => (
                <li
                  key={`${f.name}:${i}`}
                  className="flex max-w-60 items-center gap-1 rounded-md bg-muted px-2 py-1 text-xs text-[#0B1C2C]"
                >
                  <FileText className="size-3.5 shrink-0" />
                  <span className="truncate">{f.name}</span>
                  <button
                    type="button"
                    aria-label={t('chat.removeFile', { name: f.name })}
                    onClick={() => setFiles((prev) => prev.filter((_, n) => n !== i))}
                    className="ml-0.5 rounded text-muted-foreground hover:text-destructive"
                  >
                    <X className="size-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}
          <div className="flex items-end gap-2">
            {allowFiles && (
              <>
                <input
                  ref={picker}
                  type="file"
                  multiple
                  accept={ATTACHMENT_ACCEPT}
                  className="hidden"
                  onChange={(e) => {
                    addFiles(e.target.files)
                    e.target.value = ''
                  }}
                />
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  title={t('chat.addFileTitle')}
                  aria-label={t('chat.addFile')}
                  disabled={!!pending || files.length >= MAX_FILES}
                  onClick={() => picker.current?.click()}
                  className="h-11 w-11 shrink-0"
                >
                  <Paperclip className="size-4" />
                </Button>
              </>
            )}
            <DictateButton
              autoStart={autoDictate}
              disabled={!!pending}
              onText={(heard) => setDraft((d) => (d.trim() ? `${d.trim()} ${heard}` : heard).slice(0, 2000))}
            />
            {extraAction}
            <Textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={onKeyDown}
              onPaste={onPaste}
              placeholder={placeholder ?? t('chat.placeholder')}
              maxLength={2000}
              rows={2}
              className="max-h-40 min-h-11 resize-none bg-white"
            />
            <Button
              onClick={send}
              disabled={(!draft.trim() && !files.length) || !!pending}
              className="h-11 shrink-0 gap-1.5"
            >
              <SendHorizontal className="size-4" /> {t('common:actions.send')}
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
