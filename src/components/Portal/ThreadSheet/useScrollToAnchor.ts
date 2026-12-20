import { useEffect, useRef } from 'react'

// ─── Bubbles (chat, texts, WhatsApp) ─────────────────────────────────────────

export function useScrollToAnchor(ready: boolean) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (ready) ref.current?.scrollIntoView({ block: 'center' })
  }, [ready])
  return ref
}
