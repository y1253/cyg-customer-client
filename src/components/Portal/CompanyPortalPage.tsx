import { PortalUnlockProvider } from '@/context/PortalUnlockContext'
import { PortalPage } from './PortalPage'

/**
 * `/dashboard/businesses/:id` — a submitted business's Communications, Tasks, Bookkeeping and
 * Links, behind the emailed code. Bookkeeping is the full tool, kept as this business's OWN
 * books (`BookScopeProvider`), separate from the customer's general ones. The unlock lives in memory for as long as the customer stays on
 * these pages, so moving between their businesses does not ask again.
 */
export function CompanyPortalPage() {
  return (
    <PortalUnlockProvider>
      <PortalPage />
    </PortalUnlockProvider>
  )
}
