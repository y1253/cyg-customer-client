import { useRef } from 'react'
import { Loader2, Paperclip } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { REQUEST_FILE_ACCEPT } from '@/lib/request-files'

/** A hidden file input with an "Add files" button. */
export function AddFilesButton({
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
