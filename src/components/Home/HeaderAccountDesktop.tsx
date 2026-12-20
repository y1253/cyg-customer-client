import { ChevronDown, LayoutDashboard, LogOut, UserRound } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { buttonVariants } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { displayName } from '@/api/customerAuth'
import { useAuth } from '@/context/AuthContext'
import { cn } from '@/lib/utils'
import { AccountAvatar } from './AccountAvatar'

/**
 * The account corner of the transparent desktop header. Deliberately QUIETER than the
 * "Contact Us" CTA beside it: a thin divider, a plain "Log in" link and a small outlined
 * "Sign up" — so the page keeps one primary button. Signed in, it collapses to an avatar
 * chip with a menu.
 */
export function HeaderAccountDesktop() {
  const { token, customer, logout } = useAuth()
  const { t } = useTranslation(['site', 'common'])

  return (
    <div className="flex items-center gap-5 border-l border-white/20 pl-6">
      {token && customer ? (
        <DropdownMenu>
          <DropdownMenuTrigger className="flex items-center gap-2 rounded-full py-1 pr-2 pl-1 text-white outline-none transition-colors hover:bg-white/10 focus-visible:ring-3 focus-visible:ring-white/40">
            <AccountAvatar customer={customer} className="size-9 text-sm" />
            <span className="max-w-32 truncate text-base font-medium">
              {displayName(customer).split(' ')[0]}
            </span>
            <ChevronDown className="size-4 opacity-70" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="min-w-56 p-2">
            <div className="px-3 py-2">
              <p className="truncate text-sm font-semibold">{displayName(customer)}</p>
              <p className="truncate text-xs text-muted-foreground">{customer.email ?? customer.phone}</p>
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="gap-3 px-3 py-2.5" render={<Link to="/dashboard" />}>
              <LayoutDashboard /> {t('nav.dashboard')}
            </DropdownMenuItem>
            <DropdownMenuItem className="gap-3 px-3 py-2.5" render={<Link to="/dashboard/account" />}>
              <UserRound /> {t('nav.myAccount')}
            </DropdownMenuItem>
            <DropdownMenuItem className="gap-3 px-3 py-2.5" onClick={logout}>
              <LogOut /> {t('common:actions.logOut')}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ) : (
        <>
          <Link
            to="/login"
            className="text-base font-medium whitespace-nowrap text-white transition-opacity hover:opacity-70"
          >
            {t('common:actions.logIn')}
          </Link>
          <Link
            to="/signup"
            className={cn(
              buttonVariants({ variant: 'outline' }),
              'h-10 rounded-lg border-white/50 bg-transparent px-5 text-base font-semibold text-white',
              'hover:border-white hover:bg-white hover:text-[#0B1C2C]',
            )}
          >
            {t('common:actions.signUp')}
          </Link>
        </>
      )}
    </div>
  )
}
