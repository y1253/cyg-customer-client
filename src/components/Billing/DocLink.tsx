import { ExternalLink } from 'lucide-react'
import { cn } from '@/lib/utils'

export function DocLink({ href, label, strong = false }: { href: string; label: string; strong?: boolean }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn('inline-flex items-center gap-1 text-brand hover:underline', strong && 'font-semibold')}
    >
      {label} <ExternalLink className="size-3" />
    </a>
  )
}
