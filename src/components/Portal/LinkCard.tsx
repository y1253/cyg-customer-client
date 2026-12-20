import { useState } from 'react'
import { ExternalLink, Eye, EyeOff, KeyRound, StickyNote, User } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { PortalLink } from '@/api/portal'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { LinkField } from './LinkField'

export function LinkCard({ link }: { link: PortalLink }) {
  const { t } = useTranslation(['portal', 'common'])
  const [show, setShow] = useState(false)
  const href = link.url && !/^https?:\/\//i.test(link.url) ? `https://${link.url}` : link.url

  return (
    <Card className="transition-shadow hover:shadow-md">
      <CardContent className="flex flex-col gap-3 py-4">
        <div className="flex items-start justify-between gap-2">
          <p className="font-medium text-[#0B1C2C]">{link.label}</p>
          {href && (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-[#1f8f86] hover:underline"
            >
              {t('common:actions.open')} <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>
        {link.url && <p className="-mt-2 truncate text-xs text-muted-foreground">{link.url}</p>}

        {(link.username || link.password) && (
          <div className="flex flex-col gap-1.5 rounded-lg bg-muted/50 p-2.5">
            {link.username && (
              <LinkField icon={<User className="h-3.5 w-3.5" />} value={link.username} copy={link.username} />
            )}
            {link.password && (
              <LinkField
                icon={<KeyRound className="h-3.5 w-3.5" />}
                value={show ? link.password : '•'.repeat(Math.min(link.password.length, 12))}
                mono
                copy={link.password}
                extra={
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    onClick={() => setShow((s) => !s)}
                    aria-label={show ? t('links.hidePassword') : t('links.showPassword')}
                  >
                    {show ? <EyeOff /> : <Eye />}
                  </Button>
                }
              />
            )}
          </div>
        )}

        {link.note && (
          <p className="flex gap-1.5 text-xs whitespace-pre-wrap text-muted-foreground">
            <StickyNote className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            {link.note}
          </p>
        )}
      </CardContent>
    </Card>
  )
}
