import type { ReactNode, Ref } from 'react'
import { cn } from '@/lib/utils'

interface MessageBubbleProps {
  /** The customer's own message: right-hand side, teal. */
  own: boolean
  /** Who wrote it, in small bold over the message. */
  who?: ReactNode
  /** The time line under the message. */
  time?: ReactNode
  /** Width, ring, opacity … added to the bubble. */
  className?: string
  /** On the row, e.g. to scroll a linked message into view. */
  rowRef?: Ref<HTMLDivElement>
  children: ReactNode
}

/** A chat message bubble: the customer on the right (teal), the other side on the left. */
export function MessageBubble({ own, who, time, className, rowRef, children }: MessageBubbleProps) {
  return (
    <div ref={rowRef} className={cn('flex', own ? 'justify-end' : 'justify-start')}>
      <div
        className={cn(
          'rounded-2xl px-3.5 py-2 text-sm shadow-sm',
          own ? 'rounded-br-md bg-[#3BBFB4] text-white' : 'rounded-bl-md border bg-background',
          className,
        )}
      >
        {who && <p className={cn('mb-0.5 text-xs font-semibold', own ? 'text-white/90' : 'text-[#1f8f86]')}>{who}</p>}
        {children}
        {time && <p className={cn('mt-1 text-right text-[10px]', own ? 'text-white/75' : 'text-muted-foreground')}>{time}</p>}
      </div>
    </div>
  )
}
