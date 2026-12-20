import { useTranslation } from 'react-i18next'
import { type Statement } from '@/api/bookkeeping/statements'
import { statementHelp } from '@/lib/statement-errors'

/** step8: the full story of a statement we could not read — the checks, what it means, what to do. */
export function StatementDetails({ s }: { s: Statement }) {
  const { t } = useTranslation(['books', 'common'])
  const help = statementHelp(s, s.problem?.kind)
  return (
    <div className="mt-3 rounded-lg bg-muted/50 px-3 py-2.5 text-xs text-[#0B1C2C]/90">
      {/* step9: every saved error. */}
      {(s.errors?.length ?? 0) > 0 && (
        <>
          <p className="font-semibold">{t('statements.everyProblem')}</p>
          <ul className="mt-0.5 mb-2 list-disc space-y-1 pl-5">
            {s.errors!.map((e) => (
              <li key={e.id}>
                <span className="font-medium">{e.title}</span>
                {e.source === 'AI' && <span className="text-muted-foreground"> · {t('statements.notedByAi')}</span>}
                <span className="block text-[#0B1C2C]/75">{e.text}</span>
              </li>
            ))}
          </ul>
        </>
      )}
      {s.errorDetail && (
        <>
          <p className="font-semibold">{t('statements.whatWentWrong')}</p>
          <p className="mt-0.5 mb-2 font-mono text-[11px] break-words whitespace-pre-wrap">{s.errorDetail}</p>
        </>
      )}
      {!!s.checks?.length && (
        <>
          <p className="font-semibold">{t('statements.whatDidNotMatch')}</p>
          <ul className="mt-0.5 mb-2 list-disc pl-5">
            {s.checks.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </>
      )}
      {help && (
        <>
          <p className="font-semibold">{t('statements.whatMeans')}</p>
          <p className="mt-0.5">{help.what}</p>
          <p className="mt-2 font-semibold">{t('statements.whatToDo')}</p>
          <ul className="mt-0.5 list-disc pl-5">
            {help.todo.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </>
      )}
      {s.customerNote && (
        <p className="mt-2">
          <span className="font-semibold">{t('statements.youTold')} </span>
          {s.customerNote}
        </p>
      )}
    </div>
  )
}
