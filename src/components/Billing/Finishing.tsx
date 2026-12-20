import { useEffect, useState } from 'react'
import { Loader2, RefreshCw } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { refreshSubscription, SUBSCRIPTION_KEY } from '@/api/billing'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { useAuth } from '@/context/AuthContext'
import { SETTLED } from './subscribe-settled'

/** Stripe usually confirms within seconds of the payment; wait this long before giving up. */
const POLL_MS = 2_000

const POLL_FOR_MS = 30_000

/**
 * After the payment (`?done=1`): re-reads Stripe every 2 s, for up to 30 s, until the
 * plan is open, then goes to Bookkeeping. Slower than that = a note and a
 * Refresh button (the hourly sync on the server catches a lost webhook).
 */
export function Finishing() {
  const { t } = useTranslation(['dashboard', 'common'])
  const { token } = useAuth()
  const qc = useQueryClient()
  const navigate = useNavigate()
  const [timedOut, setTimedOut] = useState(false)
  const [round, setRound] = useState(0)

  useEffect(() => {
    if (!token) return
    let stopped = false
    let timer: ReturnType<typeof setTimeout> | undefined
    const started = Date.now()
    const check = async () => {
      try {
        const sub = await refreshSubscription(token)
        if (stopped) return
        qc.setQueryData(SUBSCRIPTION_KEY, sub)
        // The trial is open too — wait until Stripe's payment has opened the plan.
        if (SETTLED.includes(sub.access.reason)) {
          // Whatever was fetched while locked (errors) is fetched again.
          void qc.invalidateQueries()
          navigate('/dashboard/bookkeeping', { replace: true })
          return
        }
      } catch {
        // A blip — the next round asks again.
      }
      if (stopped) return
      if (Date.now() - started >= POLL_FOR_MS) setTimedOut(true)
      else timer = setTimeout(check, POLL_MS)
    }
    void check()
    return () => {
      stopped = true
      clearTimeout(timer)
    }
  }, [token, qc, navigate, round])

  return (
    <Card className="mx-auto mt-10 max-w-md rounded-2xl border-0 py-10 text-center shadow-sm ring-1 ring-black/5">
      <CardContent className="flex flex-col items-center gap-4 px-8">
        {timedOut ? (
          <>
            <p className="text-base font-semibold text-[#0B1C2C]">{t('billing.page.finishingSlow')}</p>
            <Button variant="outline" onClick={() => {
                setTimedOut(false)
                setRound((r) => r + 1)
              }}>
              <RefreshCw /> {t('billing.page.refresh')}
            </Button>
          </>
        ) : (
          <>
            <Loader2 className="size-8 animate-spin text-brand" />
            <p className="text-base font-semibold text-[#0B1C2C]">{t('billing.page.finishing')}</p>
          </>
        )}
      </CardContent>
    </Card>
  )
}
