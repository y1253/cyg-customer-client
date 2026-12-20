import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { type AccrualKind } from '@/api/bookkeeping/accruals'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { useCreateAccrualKind } from '@/hooks/accruals/useCreateAccrualKind'
import { ErrorText } from '@/components/common/ErrorText'
import { TypeChip } from './TypeChip'

/** "+ New type": its name, money in or out, and whether it affects the books. */
export function NewKindForm({ onCancel, onMade }: { onCancel: () => void; onMade: (k: AccrualKind) => void }) {
  const { t } = useTranslation(['ledger', 'common'])
  const create = useCreateAccrualKind()
  const [name, setName] = useState('')
  const [isIncoming, setIncoming] = useState(true)
  const [posts, setPosts] = useState(true)
  return (
    <div className="-mt-1 flex flex-col gap-3 rounded-lg border bg-muted/30 p-3">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="accrual-kind-name">{t('accrual.newKindName')}</Label>
        <Input
          id="accrual-kind-name"
          value={name}
          maxLength={64}
          autoFocus
          placeholder={t('accrual.newKindPlaceholder')}
          onChange={(e) => setName(e.target.value)}
        />
      </div>
      <div className="grid grid-cols-2 gap-1 rounded-lg border bg-background p-1">
        {[true, false].map((v) => (
          <TypeChip
            key={String(v)}
            label={v ? t('accrual.receivable') : t('accrual.payable')}
            active={isIncoming === v}
            disabled={false}
            onClick={() => setIncoming(v)}
          />
        ))}
      </div>
      <label className="flex items-center justify-between gap-3 text-sm">
        <span className="flex flex-col">
          {t('accrual.affectsBooks')}
          <span className="text-xs text-muted-foreground">{t('accrual.affectsBooksHint')}</span>
        </span>
        <Switch checked={posts} onCheckedChange={setPosts} />
      </label>
      <ErrorText error={create.error} size="xs" />
      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
          {t('common:actions.cancel')}
        </Button>
        <Button
          type="button"
          size="sm"
          disabled={!name.trim() || create.isPending}
          className="bg-brand text-white hover:bg-brand/85"
          onClick={() => create.mutate({ name: name.trim(), incoming: isIncoming, posts }, { onSuccess: onMade })}
        >
          {t('accrual.addKind')}
        </Button>
      </div>
    </div>
  )
}
