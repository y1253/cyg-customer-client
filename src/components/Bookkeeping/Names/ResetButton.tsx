import { useTranslation } from 'react-i18next'
import { RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'

/** Remove the customer's own change: the rows go back to the default. */
export function ResetButton({ onReset, resetting }: { onReset: () => void; resetting: boolean }) {
  const { t } = useTranslation(['names', 'common'])
  return (
    <Button
      variant="ghost"
      size="icon-sm"
      title={t('resetToDefault')}
      disabled={resetting}
      onClick={onReset}
      className="text-muted-foreground"
    >
      <RotateCcw />
    </Button>
  )
}
