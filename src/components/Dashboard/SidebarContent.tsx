import { LogOut } from 'lucide-react'
import { displayName } from '@/api/customerAuth'
import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { LanguageSwitch } from '@/components/LanguageSwitch'
import { SheetClose } from '@/components/ui/sheet'
import { useAuth } from '@/context/AuthContext'
import { useAssistantEnabled } from '@/hooks/assistant/useAssistantEnabled'
import { ACCOUNT_ITEM, SUBSCRIBE_ITEM, visibleModules, type NavItem } from './nav'
import { NavRow } from './NavRow'

/**
 * Logo, modules, and the signed-in customer — shared by the desktop rail and the mobile sheet.
 * `plan` (2026-11-25): locked = only Subscribe, My account and Log out; no modules at all
 * while it is not known yet (no flash of either list).
 */
export function SidebarContent({ inSheet = false, plan }: { inSheet?: boolean; plan: 'loading' | 'open' | 'locked' }) {
  const { t } = useTranslation(['dashboard', 'common'])
  const { customer, logout } = useAuth()
  const navigate = useNavigate()
  const assistant = useAssistantEnabled(plan === 'open')
  // In the mobile sheet a link also closes the sheet.
  const row = (item: NavItem) =>
    inSheet ? (
      <SheetClose key={item.labelKey} render={<div />} className="block">
        <NavRow item={item} />
      </SheetClose>
    ) : (
      <NavRow key={item.labelKey} item={item} />
    )

  return (
    <div className="flex h-full flex-col">
      <Link to="/" className="px-5 pt-6 pb-8" aria-label={t('common:nav.home')}>
        <img src="/site/logo.png" alt="CYG Finance" className="h-10 w-auto brightness-0 invert" />
      </Link>
      <p className="px-6 pb-2 text-[11px] font-semibold uppercase tracking-[2px] text-white/40">
        {t('nav.services')}
      </p>
      <nav className="flex flex-col gap-1 px-3">
        {plan === 'open' ? visibleModules(assistant).map(row) : plan === 'locked' && row(SUBSCRIBE_ITEM)}
      </nav>
      <div className="mt-auto flex flex-col gap-1 border-t border-white/10 px-3 py-4">
        <LanguageSwitch tone="dark" className="mb-2 ml-3 self-start" />
        {row(ACCOUNT_ITEM)}
        <button
          type="button"
          onClick={() => {
            navigate('/', { replace: true })
            logout()
          }}
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-white/70 transition-colors hover:bg-white/5 hover:text-white"
        >
          <LogOut className="size-[18px]" /> {t('common:actions.logOut')}
        </button>
        {customer && (
          <div className="mt-3 flex items-center gap-3 rounded-xl bg-white/5 px-3 py-3">
            {customer.avatarUrl ? (
              <img
                src={customer.avatarUrl}
                alt=""
                referrerPolicy="no-referrer"
                className="size-9 rounded-full object-cover"
              />
            ) : (
              <span className="flex size-9 items-center justify-center rounded-full bg-brand text-sm font-semibold text-white">
                {displayName(customer).charAt(0).toUpperCase()}
              </span>
            )}
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-white">{displayName(customer)}</p>
              <p className="truncate text-xs text-white/50">{customer.email ?? customer.phone}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
