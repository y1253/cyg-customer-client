import { type ReactNode } from 'react'
import { formatFull } from '@/lib/portal-format'
import { cn } from '@/lib/utils'
import { MessageBubble } from '@/components/common/MessageBubble'

export function Bubble({
  own,
  anchor,
  anchorRef,
  who,
  at,
  children,
}: {
  own: boolean
  anchor: boolean
  anchorRef?: React.Ref<HTMLDivElement>
  who?: string
  at: string
  children: ReactNode
}) {
  return (
    <MessageBubble
      own={own}
      who={who}
      time={formatFull(at)}
      rowRef={anchor ? anchorRef : undefined}
      className={cn('max-w-[80%]', anchor && 'ring-2 ring-amber-400 ring-offset-2')}
    >
      {children}
    </MessageBubble>
  )
}
