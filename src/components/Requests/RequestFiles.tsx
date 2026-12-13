import { useRef, useState, type DragEvent, type ReactNode } from 'react'
import { FileText, ImageIcon, Loader2, Paperclip, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { openRequestFile, type FeatureRequest, type RequestFile } from '@/api/featureRequests'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useAuth } from '@/context/AuthContext'
import { useAddRequestFiles, useDeleteRequestFile } from '@/hooks/useFeatureRequests'
import { formatBytes } from '@/lib/portal-format'
import {
  acceptRequestFiles,
  REQUEST_FILE_ACCEPT,
  type RequestFileProblem,
} from '@/lib/request-files'
import { cn } from '@/lib/utils'

/** The sentence for what was refused. */
function useProblemText() {
  const { t } = useTranslation('dashboard')
  return (p: RequestFileProblem | null): string | null =>
    !p
      ? null
      : p.kind === 'tooMany'
        ? t('requests.files.tooMany', { max: p.max })
        : t(`requests.files.${p.kind}`, { name: p.name })
}

/** A hidden file input with an "Add files" button. */
function AddFilesButton({
  onPick,
  disabled,
  busy,
}: {
  onPick: (files: File[]) => void
  disabled?: boolean
  busy?: boolean
}) {
  const { t } = useTranslation('dashboard')
  const input = useRef<HTMLInputElement>(null)
  return (
    <>
      <input
        ref={input}
        type="file"
        multiple
        accept={REQUEST_FILE_ACCEPT}
        className="hidden"
        onChange={(e) => {
          onPick(Array.from(e.target.files ?? []))
          e.target.value = ''
        }}
      />
      <Button
        type="button"
        size="sm"
        variant="outline"
        disabled={disabled || busy}
        onClick={() => input.current?.click()}
        className="h-7 gap-1.5"
      >
        {busy ? <Loader2 className="size-3.5 animate-spin" /> : <Paperclip className="size-3.5" />}
        {busy ? t('requests.files.uploading') : t('requests.files.add')}
      </Button>
    </>
  )
}

function FileChip({
  name,
  mime,
  size,
  onOpen,
  onRemove,
}: {
  name: string
  mime: string
  size: number
  onOpen?: () => void
  onRemove?: () => void
}) {
  const { t } = useTranslation('dashboard')
  const Icon = mime.startsWith('image/') ? ImageIcon : FileText
  const label: ReactNode = (
    <>
      <Icon className="size-3.5 shrink-0 text-muted-foreground" />
      <span className="truncate">{name}</span>
      <span className="shrink-0 text-muted-foreground">{formatBytes(size)}</span>
    </>
  )
  return (
    <span className="inline-flex max-w-full items-center gap-1 rounded-md border bg-slate-50 py-0.5 pr-1 pl-2 text-xs">
      {onOpen ? (
        <button
          type="button"
          onClick={onOpen}
          title={t('requests.files.open', { name })}
          className="inline-flex min-w-0 items-center gap-1 hover:underline"
        >
          {label}
        </button>
      ) : (
        <span className="inline-flex min-w-0 items-center gap-1">{label}</span>
      )}
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          aria-label={t('requests.files.remove', { name })}
          title={t('requests.files.remove', { name })}
          className="rounded p-0.5 text-muted-foreground hover:bg-slate-200 hover:text-destructive"
        >
          <X className="size-3" />
        </button>
      )}
    </span>
  )
}

/** Files dropped onto an element, ready for `acceptRequestFiles`. */
function dropProps(onFiles: (files: File[]) => void) {
  return {
    onDragOver: (e: DragEvent) => {
      if (e.dataTransfer.types.includes('Files')) e.preventDefault()
    },
    onDrop: (e: DragEvent) => {
      if (!e.dataTransfer.files.length) return
      e.preventDefault()
      onFiles(Array.from(e.dataTransfer.files))
    },
  }
}

/**
 * 2026-12-13: the files picked in "Describe it", sent with the request. The picker and a drop on
 * it go through `acceptRequestFiles`; so does a paste in the form (`ReportDialog`).
 */
export function NewRequestFiles({ files, onChange }: { files: File[]; onChange: (files: File[]) => void }) {
  const { t } = useTranslation('dashboard')
  const problemText = useProblemText()
  const [problem, setProblem] = useState<string | null>(null)
  const add = (picked: File[]) => {
    const r = acceptRequestFiles(picked, files.length)
    setProblem(problemText(r.problem))
    if (r.files.length) onChange([...files, ...r.files])
  }
  return (
    <div
      {...dropProps(add)}
      className="grid gap-1.5 rounded-lg border border-dashed px-3 py-2"
    >
      <div className="flex flex-wrap items-center gap-2">
        <AddFilesButton onPick={add} />
        <span className="text-xs text-muted-foreground">{t('requests.files.hint')}</span>
      </div>
      {files.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {files.map((f, i) => (
            <FileChip
              key={`${f.name}-${i}`}
              name={f.name}
              mime={f.type}
              size={f.size}
              onRemove={() => {
                setProblem(null)
                onChange(files.filter((_, j) => j !== i))
              }}
            />
          ))}
        </div>
      )}
      {problem && <p className="text-xs text-destructive">{problem}</p>}
    </div>
  )
}

/** 2026-12-13: their files on a request card — open, remove, add more. */
export function RequestCardFiles({ request: r }: { request: FeatureRequest }) {
  const { t } = useTranslation(['dashboard', 'common'])
  const { token } = useAuth()
  const problemText = useProblemText()
  const addFiles = useAddRequestFiles()
  const removeFile = useDeleteRequestFile()
  const [error, setError] = useState<string | null>(null)
  const [removing, setRemoving] = useState<RequestFile | null>(null)

  const add = (picked: File[]) => {
    const res = acceptRequestFiles(picked, r.attachments.length)
    setError(problemText(res.problem))
    if (!res.files.length) return
    addFiles.mutate(
      { requestId: r.id, files: res.files },
      { onError: (e) => setError(e instanceof Error ? e.message : String(e)) },
    )
  }
  const open = (f: RequestFile) => {
    if (!token) return
    setError(null)
    openRequestFile(token, f.id).catch((e: unknown) => setError(e instanceof Error ? e.message : String(e)))
  }

  return (
    <div {...dropProps(add)} className={cn('mt-3 flex flex-wrap items-center gap-1.5')}>
      {r.attachments.map((f) => (
        <FileChip
          key={f.id}
          name={f.filename}
          mime={f.mimeType}
          size={f.sizeBytes}
          onOpen={() => open(f)}
          onRemove={() => setRemoving(f)}
        />
      ))}
      <AddFilesButton onPick={add} busy={addFiles.isPending} />
      {error && <p className="w-full text-xs text-destructive">{error}</p>}

      <Dialog open={removing !== null} onOpenChange={(o) => !o && setRemoving(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('requests.files.removeYes')}</DialogTitle>
            <DialogDescription>
              {removing && t('requests.files.removeConfirm', { name: removing.filename })}
            </DialogDescription>
          </DialogHeader>
          {removeFile.isError && <p className="text-sm text-destructive">{removeFile.error.message}</p>}
          <DialogFooter>
            <Button variant="outline" onClick={() => setRemoving(null)}>
              {t('common:actions.cancel')}
            </Button>
            <Button
              variant="destructive"
              disabled={removeFile.isPending}
              onClick={() => removing && removeFile.mutate(removing.id, { onSuccess: () => setRemoving(null) })}
            >
              {removeFile.isPending && <Loader2 className="size-4 animate-spin" />}
              {t('requests.files.removeYes')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
