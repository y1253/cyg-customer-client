import { Lightbulb, Trash2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useAssistantRules } from '@/hooks/assistant/useAssistantRules'
import { useDeleteAssistantRule } from '@/hooks/assistant/useDeleteAssistantRule'
import { ErrorText } from '@/components/common/ErrorText'

/** The short rules the AI saved for this book; deleting one makes the AI forget it. */
export function LearnedRules() {
  const { t } = useTranslation(['assistant', 'common'])
  const rules = useAssistantRules()
  const remove = useDeleteAssistantRule()
  const list = rules.data ?? []
  return (
    <section className="rounded-2xl bg-white p-5 ring-1 ring-black/5">
      <h3 className="flex items-center gap-2 font-semibold text-[#0B1C2C]">
        <Lightbulb className="size-4 text-amber-500" /> {t('panel.learnedTitle')}
      </h3>
      <p className="mt-0.5 text-sm text-muted-foreground">
        {t('panel.learnedHelp')}
      </p>
      {rules.isLoading ? (
        <Skeleton className="mt-3 h-10 rounded-lg" />
      ) : !list.length ? (
        <p className="mt-3 text-sm text-muted-foreground">{t('panel.nothingYet')}</p>
      ) : (
        <ul className="mt-3 divide-y rounded-xl ring-1 ring-black/5">
          {list.map((r) => (
            <li key={r.id} className="flex items-center gap-3 px-3 py-2 text-sm">
              <span className="min-w-0 flex-1">{r.text}</span>
              <span className="shrink-0 text-[11px] text-muted-foreground uppercase">{r.topic.toLowerCase()}</span>
              <Button
                variant="ghost"
                size="icon-sm"
                title={t('panel.forgetRule')}
                aria-label={t('panel.forgetRule')}
                disabled={remove.isPending}
                onClick={() => remove.mutate(r.id)}
                className="text-muted-foreground hover:text-destructive"
              >
                <Trash2 />
              </Button>
            </li>
          ))}
        </ul>
      )}
      <ErrorText error={remove.error} className="mt-2" />
    </section>
  )
}
