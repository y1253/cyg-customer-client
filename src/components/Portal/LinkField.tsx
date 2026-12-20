import { useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'

export function LinkField({
  icon,
  value,
  copy,
  mono,
  extra,
}: {
  icon: React.ReactNode
  value: string
  copy: string
  mono?: boolean
  extra?: React.ReactNode
}) {
  const { t } = useTranslation(['portal', 'common'])
  const [copied, setCopied] = useState(false)
  return (
    <div className="flex items-center gap-2 text-sm">
      <span className="text-muted-foreground">{icon}</span>
      <span className={`min-w-0 flex-1 truncate ${mono ? 'font-mono tracking-wide' : ''}`}>{value}</span>
      {extra}
      <Button
        variant="ghost"
        size="icon-xs"
        aria-label={t('common:actions.copy')}
        onClick={() => {
          void navigator.clipboard.writeText(copy).then(() => {
            setCopied(true)
            setTimeout(() => setCopied(false), 1500)
          })
        }}
      >
        {copied ? <Check className="text-emerald-600" /> : <Copy />}
      </Button>
    </div>
  )
}
