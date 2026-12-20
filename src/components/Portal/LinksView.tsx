import { Link2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { usePortalLinks } from '@/hooks/portal/usePortalLinks'
import { ErrorText } from '@/components/common/ErrorText'
import { LinkCard } from './LinkCard'

/** The company's saved links and logins, as our team keeps them. Read-only. */
export function LinksView({ companyId }: { companyId: number }) {
  const { t } = useTranslation(['portal', 'common'])
  const links = usePortalLinks(companyId)

  if (links.isPending) {
    return (
      <div className="grid gap-3 sm:grid-cols-2">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-32 w-full" />
        ))}
      </div>
    )
  }
  if (links.isError) return <ErrorText>{links.error.message}</ErrorText>
  if (links.data.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
          <Link2 className="h-10 w-10 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">{t('links.empty')}</p>
        </CardContent>
      </Card>
    )
  }
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {links.data.map((l) => (
        <LinkCard key={l.id} link={l} />
      ))}
    </div>
  )
}
