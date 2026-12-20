import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Folder, FolderPlus, Pencil, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useNameFolderActions } from '@/hooks/name-files/useNameFolderActions'
import { ErrorText } from '@/components/common/ErrorText'

/** The subfolders at this level: open, rename, delete (its files move up) — and "New folder". */
export function Subfolders({
  nameForApi,
  nameKey: key,
  parentId,
  folders,
  onOpen,
}: {
  nameForApi: string | null
  nameKey: string
  parentId: number | null
  folders: Array<{ id: number; title: string }>
  onOpen: (id: number) => void
}) {
  const { t } = useTranslation(['ledger', 'common'])
  const { create, rename, remove } = useNameFolderActions()
  const [adding, setAdding] = useState<string | null>(null)
  const [editing, setEditing] = useState<{ id: number; title: string } | null>(null)
  const error = create.error ?? rename.error ?? remove.error
  return (
    <div className="flex flex-col gap-1.5">
      {folders.map((f) =>
        editing?.id === f.id ? (
          <form
            key={f.id}
            className="flex items-center gap-2"
            onSubmit={(e) => {
              e.preventDefault()
              if (editing.title.trim())
                rename.mutate({ id: f.id, title: editing.title.trim() }, { onSuccess: () => setEditing(null) })
            }}
          >
            <Input
              autoFocus
              value={editing.title}
              maxLength={128}
              onChange={(e) => setEditing({ id: f.id, title: e.target.value })}
              className="h-8"
            />
            <Button type="submit" size="sm" disabled={rename.isPending}>
              {t('common:actions.save')}
            </Button>
            <Button type="button" size="sm" variant="ghost" onClick={() => setEditing(null)}>
              {t('common:actions.cancel')}
            </Button>
          </form>
        ) : (
          <div key={f.id} className="group flex items-center gap-1 rounded-xl bg-amber-50/60 ring-1 ring-amber-600/15">
            <button
              type="button"
              onClick={() => onOpen(f.id)}
              className="flex min-w-0 flex-1 items-center gap-2.5 px-3 py-2 text-left text-sm font-medium text-[#0B1C2C]"
            >
              <Folder className="size-4 shrink-0 text-amber-600" />
              <span className="truncate">{f.title}</span>
            </button>
            <Button
              variant="ghost"
              size="icon-sm"
              title={t('files.renameFolder')}
              onClick={() => setEditing({ id: f.id, title: f.title })}
            >
              <Pencil />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              title={t('files.deleteFolder')}
              disabled={remove.isPending}
              onClick={() => remove.mutate(f.id)}
              className="text-muted-foreground hover:text-destructive"
            >
              <Trash2 />
            </Button>
          </div>
        ),
      )}
      {adding !== null ? (
        <form
          className="flex items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            const title = adding.trim()
            if (title)
              create.mutate({ name: key ? nameForApi : null, parentId, title }, { onSuccess: () => setAdding(null) })
          }}
        >
          <Input
            autoFocus
            value={adding}
            maxLength={128}
            placeholder={t('files.folderPlaceholder')}
            onChange={(e) => setAdding(e.target.value)}
            className="h-8"
          />
          <Button type="submit" size="sm" disabled={create.isPending}>
            {t('files.create')}
          </Button>
          <Button type="button" size="sm" variant="ghost" onClick={() => setAdding(null)}>
            {t('common:actions.cancel')}
          </Button>
        </form>
      ) : (
        <Button variant="ghost" size="sm" onClick={() => setAdding('')} className="w-fit gap-1.5 text-muted-foreground">
          <FolderPlus className="size-4" /> {t('files.newFolder')}
        </Button>
      )}
      <ErrorText error={error} />
    </div>
  )
}
