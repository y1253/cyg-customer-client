import { Loader2, RotateCcw } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { useResumeSubscription } from '@/hooks/subscription/useResumeSubscription'

/** Undo a cancel while the cycle is still running. */
export function ResumePlanButton({ size }: { size?: 'sm' }) {
  const { t } = useTranslation(['dashboard', 'common'])
  const resume = useResumeSubscription()
  return (
    <span className="inline-flex flex-col gap-1">
      <Button
        size={size}
        className="bg-brand text-white hover:bg-brand/85"
        disabled={resume.isPending}
        onClick={() => resume.mutate()}
      >
        {resume.isPending ? <Loader2 className="animate-spin" /> : <RotateCcw />}
        {t('billing.manage.resume')}
      </Button>
      {resume.error && (
        <span role="alert" className="text-sm text-destructive">
          {resume.error.message}
        </span>
      )}
    </span>
  )
}
