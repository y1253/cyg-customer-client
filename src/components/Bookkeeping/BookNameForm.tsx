import { useState, type FormEvent } from 'react'
import { Loader2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { Book } from '@/api/books'
import { Button } from '@/components/ui/button'
import { DialogClose, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useCreateBook } from '@/hooks/books/useCreateBook'
import { useRenameBook } from '@/hooks/books/useRenameBook'

export function BookNameForm({
  mode,
  current,
  onDone,
}: {
  mode: 'new' | 'rename'
  current: Book
  onDone: (book: Book) => void
}) {
  const { t } = useTranslation(['books', 'common'])
  const create = useCreateBook()
  const rename = useRenameBook()
  const [name, setName] = useState(mode === 'rename' ? current.name : '')
  const pending = create.isPending || rename.isPending
  const error = create.error ?? rename.error

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const clean = name.trim()
    if (!clean) return
    if (mode === 'new') create.mutate(clean, { onSuccess: onDone })
    else rename.mutate({ id: current.id, name: clean }, { onSuccess: onDone })
  }

  return (
    <form onSubmit={submit} className="contents">
      <DialogHeader>
        <DialogTitle>{mode === 'new' ? t('switcher.new') : t('switcher.renameTitle')}</DialogTitle>
        <DialogDescription>
          {mode === 'new'
            ? t('switcher.newHint')
            : t('switcher.renameHint')}
        </DialogDescription>
      </DialogHeader>
      <div className="grid gap-1.5">
        <Label htmlFor="book-name">{t('switcher.nameLabel')}</Label>
        <Input
          id="book-name"
          autoFocus
          maxLength={120}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={t('switcher.namePlaceholder')}
        />
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error.message}
          </p>
        )}
      </div>
      <DialogFooter>
        <DialogClose render={<Button type="button" variant="outline" />}>{t('common:actions.cancel')}</DialogClose>
        <Button type="submit" disabled={pending || !name.trim()} className="bg-brand text-white hover:bg-brand/85">
          {pending && <Loader2 className="size-4 animate-spin" />}
          {mode === 'new' ? t('switcher.create') : t('common:actions.save')}
        </Button>
      </DialogFooter>
    </form>
  )
}
