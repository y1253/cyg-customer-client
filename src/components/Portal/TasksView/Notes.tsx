import { useTranslation } from 'react-i18next'
import { NoteLine } from './NoteLine'

export function Notes({ adminNote, teamNote }: { adminNote: string | null; teamNote: string | null }) {
  const { t } = useTranslation(['portal', 'common'])
  if (!adminNote && !teamNote) return null
  return (
    <div className="flex flex-col gap-1 pl-7">
      {adminNote && <NoteLine label={t('tasks.noteFromCyg')} text={adminNote} className="bg-amber-50 text-amber-900" />}
      {teamNote && <NoteLine label={t('tasks.noteFromBookkeeper')} text={teamNote} className="bg-teal-50 text-teal-900" />}
    </div>
  )
}
