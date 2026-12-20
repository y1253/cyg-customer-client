import { LogOut } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { buttonVariants } from '@/components/ui/button'
import { SheetClose } from '@/components/ui/sheet'
import { displayName } from '@/api/customerAuth'
import { useAuth } from '@/context/AuthContext'
import { cn } from '@/lib/utils'
import { AccountAvatar } from './AccountAvatar'

/** The same corner inside the mobile menu sheet, under the Contact Us CTA. */
export function HeaderAccountMobile() {
  const { token, customer, logout } = useAuth()
  const { t } = useTranslation(['site', 'common'])

  if (token && customer) {
    return (
      <div className="mt-6 flex items-center gap-3 border-t pt-6">
        <AccountAvatar customer={customer} className="size-11 text-base" />
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold">{displayName(customer)}</p>
          <SheetClose
            render={<Link to="/dashboard" />}
            className="text-sm font-medium text-brand hover:underline"
          >
            {t('nav.goToDashboard')}
          </SheetClose>
        </div>
        <SheetClose
          onClick={logout}
          className={cn(buttonVariants({ variant: 'outline' }), 'h-10 gap-2 rounded-lg px-4')}
        >
          <LogOut className="size-4" /> {t('common:actions.logOut')}
        </SheetClose>
      </div>
    )
  }

  return (
    <div className="mt-6 grid grid-cols-2 gap-3 border-t pt-6">
      <SheetClose
        render={<Link to="/login" />}
        className={cn(buttonVariants({ variant: 'outline' }), 'h-12 rounded-lg text-base font-semibold')}
      >
        {t('common:actions.logIn')}
      </SheetClose>
      <SheetClose
        render={<Link to="/signup" />}
        className={cn(
          buttonVariants({ variant: 'outline' }),
          'h-12 rounded-lg border-brand text-base font-semibold text-brand hover:bg-brand hover:text-white',
        )}
      >
        {t('common:actions.signUp')}
      </SheetClose>
    </div>
  )
}
