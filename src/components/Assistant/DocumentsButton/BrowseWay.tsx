import { useRef, useState } from 'react'
import { Laptop } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { ATTACHMENT_ACCEPT, isAcceptedAttachment, MAX_ATTACHMENT_BYTES } from '@/api/attachments'
import { useUploadAttachments } from '@/hooks/attachments/useUploadAttachments'
import { ActionRow } from '@/components/common/ActionRow'

/** Files from this computer — Unsorted first, the AI files each under its name. */
export function BrowseWay() {
  const { t } = useTranslation(['assistant', 'common'])
  const input = useRef<HTMLInputElement>(null)
  const upload = useUploadAttachments()
  const [note, setNote] = useState<string | null>(null)
  return (
    <>
      <ActionRow
        variant="menu"
        icon={<Laptop className="size-4" />}
        title={
          upload.isPending
            ? t('documents.uploading', { pct: Math.round(upload.progress * 100) })
            : t('documents.fromComputer')
        }
        hint={note ?? t('documents.fromComputerHint')}
        busy={upload.isPending}
        onClick={() => input.current?.click()}
      />
      <input
        ref={input}
        type="file"
        accept={ATTACHMENT_ACCEPT}
        multiple
        hidden
        onChange={(e) => {
          const all = Array.from(e.target.files ?? [])
          e.target.value = ''
          const ok = all.filter((f) => isAcceptedAttachment(f) && f.size <= MAX_ATTACHMENT_BYTES)
          if (!ok.length) return setNote(all.length ? t('documents.cannotRead') : null)
          upload.mutate(
            { files: ok },
            {
              onSuccess: () => setNote(t('documents.added', { count: ok.length })),
              onError: (err) => setNote(err.message),
            },
          )
        }}
      />
    </>
  )
}
