import { useTranslation } from 'react-i18next'
import { Plus, UserRound, Users } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface NamesHeaderProps {
  onAddName: () => void
  onAddGroup: () => void
  onAddSplitRule: () => void
}

/** The Names tab title and its three add buttons. */
export function NamesHeader({ onAddName, onAddGroup, onAddSplitRule }: NamesHeaderProps) {
  const { t } = useTranslation(['names', 'common'])
  return (
    <div className="flex flex-col gap-3 border-b px-5 py-4 sm:flex-row sm:items-center">
      <div className="min-w-0 flex-1">
        <h2 className="font-semibold text-[#0B1C2C]">{t('tab.title')}</h2>
        <p className="text-sm text-muted-foreground">{t('tab.intro')}</p>
      </div>
      <div className="flex shrink-0 flex-wrap gap-2">
        <Button
          variant="outline"
          onClick={onAddName}
          className="h-10 gap-2 rounded-lg px-4"
          title={t('tab.addNameTitle')}
        >
          <UserRound className="size-4" />
          {t('tab.addName')}
        </Button>
        <Button
          variant="outline"
          onClick={onAddGroup}
          className="h-10 gap-2 rounded-lg px-4"
          title={t('tab.addGroupTitle')}
        >
          <Users className="size-4" />
          {t('tab.addGroup')}
        </Button>
        <Button onClick={onAddSplitRule} className="h-10 gap-2 rounded-lg bg-brand px-4 text-white hover:bg-brand/85">
          <Plus className="size-4" />
          {t('tab.addSplitRule')}
        </Button>
      </div>
    </div>
  )
}
