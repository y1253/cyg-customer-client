import { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import { useTranslation } from 'react-i18next'
import { useAttachments } from '@/hooks/attachments/useAttachments'
import { usePhoneUploadLink } from '@/hooks/name-files/usePhoneUploadLink'
import { ErrorText } from '@/components/common/ErrorText'
import { Spinner } from '@/components/common/Spinner'

/** A QR code to a 30-minute upload page; counts what arrives while it is open. */
export function QrPanel() {
  const { t } = useTranslation(['assistant', 'common'])
  const link = usePhoneUploadLink()
  const attachments = useAttachments()
  const [qr, setQr] = useState<string | null>(null)
  // The newest file when the code was shown — anything newer came from the phone (or elsewhere).
  const [lastId] = useState(() => Math.max(0, ...(attachments.data ?? []).map((a) => a.id)))
  const { refetch } = attachments
  const { mutate } = link

  useEffect(() => {
    mutate({}, {
      onSuccess: (r) =>
        QRCode.toDataURL(r.url, { margin: 1, width: 360, errorCorrectionLevel: 'M' }).then(setQr, () => setQr(null)),
    })
  }, [mutate])
  // While the code is shown, look for new files every few seconds.
  useEffect(() => {
    const t = setInterval(() => void refetch(), 3000)
    return () => clearInterval(t)
  }, [refetch])

  const received = (attachments.data ?? []).filter((a) => a.id > lastId).length
  return (
    <div className="mx-1 flex flex-col items-center gap-2 rounded-xl bg-muted/50 p-3 text-center">
      {link.isPending || (!qr && !link.error) ? (
        <Spinner size="lg" className="my-16" />
      ) : link.error ? (
        <ErrorText size="xs">{link.error.message}</ErrorText>
      ) : (
        <img src={qr!} alt={t('documents.qrAlt')} className="size-44 rounded-lg bg-white p-1.5" />
      )}
      <p className="text-xs text-muted-foreground">
        {t('documents.qrHelp')}
      </p>
      {received > 0 && (
        <p className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-800">
          {t('documents.received', { count: received })}
        </p>
      )}
    </div>
  )
}
