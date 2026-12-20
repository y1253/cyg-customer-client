import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export function TypeChip({
  label,
  active,
  disabled,
  onClick,
}: {
  label: string
  active: boolean
  disabled: boolean
  onClick: () => void
}) {
  return (
    <Button
      type="button"
      size="sm"
      variant={active ? 'default' : 'ghost'}
      disabled={disabled && !active}
      onClick={onClick}
      className={cn('h-8 px-2 text-xs', active && 'bg-brand text-white hover:bg-brand/85')}
    >
      {label}
    </Button>
  )
}
