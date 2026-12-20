import { useState } from 'react'
import { Building2, Check, ChevronDown, Pencil, Plus } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { Book } from '@/api/books'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { sortByLabel } from '@/lib/sort'
import { cn } from '@/lib/utils'
import { BookNameForm } from './BookNameForm'

/**
 * step12c: which bookkeeping company the page shows. Every statement, file, rule and report
 * belongs to one; the customer renames them and adds more here.
 */
export function BookSwitcher({
  books,
  current,
  onSelect,
}: {
  books: Book[]
  current: Book
  onSelect: (id: number) => void
}) {
  const { t } = useTranslation(['books', 'common'])
  const [dialog, setDialog] = useState<'new' | 'rename' | null>(null)

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          className="inline-flex h-10 max-w-full items-center gap-2 rounded-lg bg-white px-3 text-sm font-medium text-[#0B1C2C] ring-1 ring-black/10 transition-colors outline-none hover:bg-[#F6F8FA] focus-visible:ring-2 focus-visible:ring-brand"
          title={t('switcher.switch')}
        >
          <Building2 className="size-4 shrink-0 text-brand" />
          <span className="truncate">{current.name}</span>
          <ChevronDown className="size-4 shrink-0 text-muted-foreground" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-64">
          {/* base-ui throws when a GroupLabel (DropdownMenuLabel) is not inside a Group. */}
          <DropdownMenuGroup>
            <DropdownMenuLabel>{t('switcher.yours')}</DropdownMenuLabel>
            {sortByLabel(books, (b) => b.name).map((b) => (
              <DropdownMenuItem
                key={b.id}
                onClick={() => onSelect(b.id)}
                className={cn('gap-2', b.id === current.id && 'font-semibold')}
              >
                <Check className={cn('size-4', b.id === current.id ? 'opacity-100' : 'opacity-0')} />
                <span className="truncate">{b.name}</span>
              </DropdownMenuItem>
            ))}
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem className="gap-2" onClick={() => setDialog('rename')}>
            <Pencil className="size-4" />
            {t('switcher.rename', { name: current.name })}
          </DropdownMenuItem>
          <DropdownMenuItem className="gap-2" onClick={() => setDialog('new')}>
            <Plus className="size-4" />
            {t('switcher.new')}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={dialog !== null} onOpenChange={(open) => !open && setDialog(null)}>
        <DialogContent>
          {dialog && (
            <BookNameForm
              key={dialog}
              mode={dialog}
              current={current}
              onDone={(book) => {
                setDialog(null)
                if (dialog === 'new') onSelect(book.id)
              }}
            />
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
