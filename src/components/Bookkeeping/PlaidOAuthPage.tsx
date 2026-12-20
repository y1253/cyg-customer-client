import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/context/AuthContext'
import { useFinishBankLink } from '@/hooks/bank-feeds/useFinishBankLink'
import { clearPendingLink, openPlaidLink, readPendingLink } from '@/lib/plaid-link'
import { ErrorText } from '@/components/common/ErrorText'

/**
 * `/plaid/oauth` — a bank that signs in on its own site (OAuth) sends the customer back here.
 * Plaid Link resumes with this URL (`receivedRedirectUri`), then we keep the bank and return
 * to the page the customer connected from.
 */
export function PlaidOAuthPage() {
  const { t } = useTranslation(['books', 'common'])
  const { token } = useAuth()
  const navigate = useNavigate()
  const { mutateAsync: finish } = useFinishBankLink()
  const [pending] = useState(readPendingLink)
  const [failed, setFailed] = useState<string | null>(null)
  const started = useRef(false)
  const error = pending
    ? failed
    : t('plaid.expired')

  useEffect(() => {
    if (started.current || !token || !pending) return
    started.current = true
    const auth = { token, companyId: pending.companyId, bookId: pending.bookId ?? null }
    openPlaidLink(pending.token, window.location.href)
      .then(async (publicToken) => {
        if (publicToken) {
          await finish({ auth, itemId: pending.itemId, publicToken })
        }
        clearPendingLink()
        navigate(pending.returnTo || '/dashboard/bookkeeping', { replace: true })
      })
      .catch((e: Error) => setFailed(e.message))
  }, [token, navigate, pending, finish])

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F6F8FA] px-4">
      <div className="max-w-sm text-center">
        {error ? (
          <>
            <ErrorText>{error}</ErrorText>
            <Button className="mt-4" onClick={() => navigate('/dashboard/bookkeeping', { replace: true })}>
              {t('plaid.back')}
            </Button>
          </>
        ) : (
          <p className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" /> {t('plaid.finishing')}
          </p>
        )}
      </div>
    </div>
  )
}
