import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { PortalTodo } from '@/api/portal'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { TodoRow } from './TodoRow'

export function SnoozedList({ todos }: { todos: PortalTodo[] }) {
  const { t } = useTranslation(['portal', 'common'])
  const [open, setOpen] = useState(false)
  return (
    <div className="flex flex-col gap-2">
      <Button variant="ghost" size="sm" className="self-start text-muted-foreground" onClick={() => setOpen((o) => !o)}>
        <ChevronDown className={cn('transition-transform', open && 'rotate-180')} />
        {t('tasks.snoozedCount', { count: todos.length })}
      </Button>
      {open && todos.map((td) => <TodoRow key={td.id} todo={td} />)}
    </div>
  )
}
