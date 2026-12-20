import { useState } from 'react'
import { Check, Copy, Loader2, Send } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useWelcomeEmail } from '@/hooks/name-files/useWelcomeEmail'
import { cn } from '@/lib/utils'

/** Copy the inbox address, or have it email a welcome to any address (theirs by default). */
export function EmailPanel({ inbox, defaultTo }: { inbox: string; defaultTo: string }) {
  const { t } = useTranslation(['assistant', 'common'])
  const [to, setTo] = useState(defaultTo)
  const [copied, setCopied] = useState(false)
  const welcome = useWelcomeEmail()
  return (
    <div className="mx-1 flex flex-col gap-1.5 rounded-xl bg-muted/50 p-2.5">
      <button
        type="button"
        onClick={() =>
          navigator.clipboard?.writeText(inbox).then(
            () => {
              setCopied(true)
              setTimeout(() => setCopied(false), 1500)
            },
            () => undefined,
          )
        }
        className="inline-flex w-fit items-center gap-1 text-xs font-medium text-brand hover:underline"
      >
        {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />} {copied ? t('common:actions.copied') : t('documents.copyAddress')}
      </button>
      <p className="text-xs text-muted-foreground">
        {t('documents.welcomeText', { inbox })}
      </p>
      <form
        className="flex gap-1.5"
        onSubmit={(e) => {
          e.preventDefault()
          if (to.trim()) welcome.mutate(to.trim())
        }}
      >
        <Input
          type="email"
          value={to}
          onChange={(e) => setTo(e.target.value)}
          placeholder={t('documents.emailPlaceholder')}
          className="h-8 bg-white"
        />
        <Button
          type="submit"
          size="sm"
          disabled={welcome.isPending || !to.trim()}
          className="shrink-0 gap-1 bg-brand text-white hover:bg-brand/85"
        >
          {welcome.isPending ? <Loader2 className="size-3.5 animate-spin" /> : <Send className="size-3.5" />} {t('common:actions.send')}
        </Button>
      </form>
      {(welcome.data || welcome.error) && (
        <p
          role="status"
          className={cn(
            'rounded-lg px-2 py-1 text-xs',
            welcome.data?.ok ? 'bg-emerald-50 text-emerald-800' : 'bg-red-50 text-destructive',
          )}
        >
          {welcome.error?.message ?? welcome.data?.message}
        </p>
      )}
    </div>
  )
}
