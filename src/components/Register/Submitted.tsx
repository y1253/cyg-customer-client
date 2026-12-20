import { CheckCircle2, Phone } from 'lucide-react'
import { Trans, useTranslation } from 'react-i18next'
import { Card, CardContent } from '@/components/ui/card'
import { BackLink } from './BackLink'

export function Submitted({
  supportNumber,
  justNow = false,
  businessName,
}: {
  supportNumber: string | null
  justNow?: boolean
  businessName?: string
}) {
  const { t } = useTranslation(['register', 'common'])
  return (
    <div className="mx-auto w-full max-w-md">
      <Card>
        <CardContent className="flex flex-col items-center gap-4 py-10 text-center">
          <CheckCircle2 className="h-14 w-14 text-green-500" />
          <div>
            <h2 className="text-xl font-semibold">
              {justNow ? t('submitted.receivedTitle') : t('submitted.submittedTitle')}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {businessName ? (
                <>
                  <Trans
                    t={t}
                    i18nKey="submitted.thanks"
                    values={{ name: businessName.trim() }}
                    components={{ b: <span className="font-medium text-foreground" /> }}
                  />{' '}
                </>
              ) : null}
              {t('submitted.inTouch')}
            </p>
          </div>
          <div className="w-full rounded-lg border bg-muted/30 p-4">
            <p className="flex items-center justify-center gap-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
              <Phone size={14} /> {t('submitted.yourNumber')}
            </p>
            {supportNumber ? (
              <>
                <p className="mt-1 text-2xl font-semibold tracking-wide">{formatNumber(supportNumber)}</p>
                <p className="mt-1 text-xs text-muted-foreground">{t('submitted.callUs')}</p>
              </>
            ) : (
              <p className="mt-1 text-sm text-muted-foreground">
                {t('submitted.settingUp')}
              </p>
            )}
          </div>
          <BackLink />
        </CardContent>
      </Card>
    </div>
  )
}

/** "+15145550100" → "(514) 555-0100"; anything else as it came. */
function formatNumber(e164: string): string {
  const m = /^\+1(\d{3})(\d{3})(\d{4})$/.exec(e164)
  return m ? `(${m[1]}) ${m[2]}-${m[3]}` : e164
}
