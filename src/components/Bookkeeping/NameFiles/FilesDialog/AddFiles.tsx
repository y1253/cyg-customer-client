import { useRef, useState, type DragEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Loader2, Paperclip } from 'lucide-react'
import { ATTACHMENT_ACCEPT, isAcceptedAttachment, MAX_ATTACHMENT_BYTES } from '@/api/attachments'
import { Progress } from '@/components/ui/progress'
import { useUploadAttachments } from '@/hooks/attachments/useUploadAttachments'
import { cn } from '@/lib/utils'
import { ErrorText } from '@/components/common/ErrorText'

/** Drop or browse files into this folder — they are read and matched like any other. */
export function AddFiles({ name, folderId }: { name: string | null; folderId: number | null }) {
  const { t } = useTranslation(['ledger', 'common'])
  const input = useRef<HTMLInputElement>(null)
  const upload = useUploadAttachments()
  const [dragging, setDragging] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)

  const accept = (list: FileList | null) => {
    const all = Array.from(list ?? [])
    if (!all.length || upload.isPending) return
    const ok = all.filter((f) => isAcceptedAttachment(f) && f.size <= MAX_ATTACHMENT_BYTES)
    const skipped = all.length - ok.length
    setNotice(skipped ? t('files.skipped', { count: skipped }) : null)
    if (ok.length) upload.mutate({ files: ok, place: { name, folderId } })
  }
  const onDrop = (e: DragEvent) => {
    e.preventDefault()
    setDragging(false)
    accept(e.dataTransfer.files)
  }

  return (
    <div className="flex shrink-0 flex-col gap-2 border-t pt-3">
      <button
        type="button"
        onClick={() => input.current?.click()}
        onDragOver={(e) => {
          e.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        disabled={upload.isPending}
        className={cn(
          'flex items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-3 text-sm transition-colors',
          dragging ? 'border-brand bg-brand/5' : 'border-black/10 hover:border-brand/60 hover:bg-brand/[0.03]',
        )}
      >
        {upload.isPending ? <Loader2 className="size-4 animate-spin text-brand" /> : <Paperclip className="size-4 text-brand" />}
        <span className="font-medium text-[#0B1C2C]">
          {upload.isPending ? t('files.uploading') : t('files.addTo', { name: name || t('files.unsorted') })}
        </span>
        <span className="hidden text-muted-foreground sm:inline">{t('files.dropHint')}</span>
      </button>
      <input
        ref={input}
        type="file"
        accept={ATTACHMENT_ACCEPT}
        multiple
        hidden
        onChange={(e) => {
          accept(e.target.files)
          e.target.value = ''
        }}
      />
      {upload.isPending && <Progress value={Math.round(upload.progress * 100)} className="h-1.5" />}
      <ErrorText error={upload.error} />
      {notice && <p className="text-sm text-amber-700">{notice}</p>}
    </div>
  )
}
