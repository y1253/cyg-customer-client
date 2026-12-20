import { displayName, type Customer } from '@/api/customerAuth'
import { cn } from '@/lib/utils'

/** Round avatar: the Google photo when there is one, else the first initial. */
export function AccountAvatar({ customer, className }: { customer: Customer; className?: string }) {
  return customer.avatarUrl ? (
    <img
      src={customer.avatarUrl}
      alt=""
      referrerPolicy="no-referrer"
      className={cn('rounded-full object-cover', className)}
    />
  ) : (
    <span
      className={cn(
        'flex items-center justify-center rounded-full bg-brand font-semibold text-white',
        className,
      )}
    >
      {displayName(customer).charAt(0).toUpperCase()}
    </span>
  )
}
