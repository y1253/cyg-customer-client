import { NavLink } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'
import { type NavItem } from './nav'

export function NavRow({ item, onNavigate }: { item: NavItem; onNavigate?: () => void }) {
  const { t } = useTranslation(['dashboard', 'common'])
  const Icon = item.icon
  return (
    <NavLink
      to={item.to}
      end={item.end}
      onClick={onNavigate}
      className={({ isActive }) =>
        cn(
          'relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
          isActive
            ? 'bg-white/10 text-white before:absolute before:inset-y-2 before:left-0 before:w-[3px] before:rounded-full before:bg-brand-light'
            : 'text-white/70 hover:bg-white/5 hover:text-white',
        )
      }
    >
      <Icon className="size-[18px] shrink-0" />
      <span className="min-w-0 truncate">{t(item.labelKey)}</span>
    </NavLink>
  )
}
