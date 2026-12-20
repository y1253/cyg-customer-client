import { useEffect } from 'react'
import { Menu } from 'lucide-react'
import { useQueryClient } from '@tanstack/react-query'
import { SUBSCRIPTION_KEY } from '@/api/billing'
import { setSubscriptionRequiredHandler } from '@/api/client'
import { Link, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { BillingBanners } from '@/components/Billing/BillingBanners'
import { DocumentsButton } from '@/components/Assistant/DocumentsButton/DocumentsButton'
import { ReportButton } from '@/components/Requests/ReportButton'
import { LanguageSwitch } from '@/components/LanguageSwitch'
import { FloatingChat } from '@/components/Assistant/FloatingChat'
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { useLiveRefresh } from '@/hooks/useLiveRefresh'
import { useSubscription } from '@/hooks/subscription/useSubscription'
import { cn } from '@/lib/utils'
import { Spinner } from '@/components/common/Spinner'
import { SidebarContent } from './SidebarContent'

/** The pages a LOCKED account can still open (2026-11-25); everything else goes to Subscribe. */
const OPEN_WHILE_LOCKED = ['/dashboard/subscribe', '/dashboard/account']

/**
 * The signed-in customer's app shell: a navy rail (the site's hero colour) with the
 * modules, and a light content area. Built to take more modules — add one to `nav.ts`.
 */
export function DashboardLayout() {
  const { t } = useTranslation(['dashboard', 'common'])
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  // 2026-11-25: the plan decides what opens. Locked = only Subscribe and My account; while
  // the first answer is on its way nothing that would hit a locked route is mounted. A read
  // that failed leaves the app open — the server still answers 402 and sends them here.
  const subscription = useSubscription()
  const known = !subscription.isPending || !!subscription.data
  const open = subscription.data ? subscription.data.access.active : subscription.isError
  const plan = !known ? 'loading' : open ? 'open' : 'locked'
  const allowedLocked = OPEN_WHILE_LOCKED.some((p) => pathname.startsWith(p))
  // step12h: changes the AI makes on any channel show without a reload.
  useLiveRefresh(open)
  // Any API call answered 402 SUBSCRIPTION_REQUIRED: re-read the plan, go to Subscribe.
  useEffect(() => {
    setSubscriptionRequiredHandler(() => {
      void queryClient.invalidateQueries({ queryKey: SUBSCRIPTION_KEY })
      if (window.location.pathname !== '/dashboard/subscribe') navigate('/dashboard/subscribe', { replace: true })
    })
    return () => setSubscriptionRequiredHandler(null)
  }, [queryClient, navigate])
  // step8 (2026-11-11, `overlooping.png`): the bookkeeping page uses the whole width — the
  // ledger needs it; every other page keeps the reading width.
  const wide = pathname.startsWith('/dashboard/bookkeeping')

  if (plan === 'locked' && !allowedLocked) return <Navigate to="/dashboard/subscribe" replace />
  return (
    <div className="min-h-svh bg-[#F5F7F7]">
      <aside className="fixed inset-y-0 left-0 hidden w-64 bg-[#0B1C2C] lg:block">
        <SidebarContent plan={plan} />
      </aside>

      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b bg-[#0B1C2C] px-4 lg:hidden">
        <Link to="/dashboard" aria-label={t('nav.dashboard')}>
          <img src="/site/logo.png" alt="CYG Finance" className="h-9 w-auto brightness-0 invert" />
        </Link>
        <div className="flex items-center gap-2">
          <LanguageSwitch tone="dark" />
          <Sheet>
            <SheetTrigger
              className="rounded-md p-2 text-white outline-none hover:bg-white/10 focus-visible:ring-3 focus-visible:ring-white/40"
              aria-label={t('common:nav.openMenu')}
            >
              <Menu className="size-6" />
            </SheetTrigger>
            <SheetContent side="left" className="w-72 border-none bg-[#0B1C2C] p-0">
              <SheetTitle className="sr-only">{t('common:nav.menu')}</SheetTitle>
              <SidebarContent inSheet plan={plan} />
            </SheetContent>
          </Sheet>
        </div>
      </header>

      <main className="lg:pl-64">
        <div className={cn('mx-auto px-4 py-8 sm:px-8 lg:py-10', wide ? 'max-w-[110rem]' : 'max-w-6xl')}>
          {!known ? (
            <div className="flex justify-center py-24">
              <Spinner size="lg" />
            </div>
          ) : (
            <>
              {subscription.data && open && !pathname.startsWith('/dashboard/subscribe') && (
                <BillingBanners sub={subscription.data} />
              )}
              <Outlet />
            </>
          )}
        </div>
      </main>

      {/* step8: the AI chat, one click away on every page. step2 (2026-11-11): beside it, the
          paperclip — the book's documents and every way to send them in. Not while locked:
          every call they make would answer 402. 2026-12-09: left of it, the bug button —
          report a bug / suggest a feature, typed or as a screen recording. */}
      {open && <ReportButton />}
      {open && <DocumentsButton />}
      {open && <FloatingChat />}
    </div>
  )
}
