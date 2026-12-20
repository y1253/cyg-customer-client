import { Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

interface SpinnerProps {
  /** md = size-5 (a list or dialog loading), lg = size-6 (a whole page / panel). */
  size?: 'md' | 'lg'
  className?: string
}

/** The grey spinner shown while a list, dialog or page loads. Buttons keep their own `Loader2`. */
export function Spinner({ size = 'md', className }: SpinnerProps) {
  return <Loader2 className={cn(className, size === 'lg' ? 'size-6' : 'size-5', 'animate-spin text-muted-foreground')} />
}
