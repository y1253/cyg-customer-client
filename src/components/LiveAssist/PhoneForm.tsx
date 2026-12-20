import { useState, type FormEvent } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Loader2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { CALL_ME_KEY } from '@/api/assistant'
import { useAuth } from '@/context/AuthContext'
import { Button } from '@/components/ui/button'
import { DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useUpdateMe } from '@/hooks/useUpdateMe'

export function PhoneForm({ onSaved, onCancel, title }: { onSaved: () => void; onCancel: () => void; title?: string }) {
  const { t } = useTranslation(['assistant', 'common'])
  const { customer } = useAuth()
  const queryClient = useQueryClient()
  const updateMe = useUpdateMe()
  const [phone, setPhone] = useState(customer?.phone ?? '')

  const save = (e: FormEvent) => {
    e.preventDefault()
    if (!phone.trim()) return
    updateMe.mutate(
      { phone: phone.trim() },
      {
        onSuccess: () => {
          void queryClient.invalidateQueries({ queryKey: CALL_ME_KEY })
          onSaved()
        },
      },
    )
  }

  return (
    <form onSubmit={save} className="contents">
      <DialogHeader>
        <DialogTitle>{title ?? t('callMe.whatNumber')}</DialogTitle>
        <DialogDescription>{title ? t('callMe.savedOnAccount') : t('callMe.savedNote')}</DialogDescription>
      </DialogHeader>
      <div className="grid gap-1.5">
        <Label htmlFor="live-phone">{t('live.phoneLabel')}</Label>
        <Input
          id="live-phone"
          autoFocus
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          value={phone}
          placeholder={t('callMe.phonePlaceholder')}
          onChange={(e) => setPhone(e.target.value)}
        />
        {updateMe.error && (
          <p role="alert" className="text-sm text-destructive">
            {updateMe.error.message}
          </p>
        )}
      </div>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel}>
          {t('common:actions.cancel')}
        </Button>
        <Button
          type="submit"
          disabled={updateMe.isPending || !phone.trim()}
          className="bg-brand text-white hover:bg-brand/85"
        >
          {updateMe.isPending && <Loader2 className="size-4 animate-spin" />}
          {t('live.phoneSave')}
        </Button>
      </DialogFooter>
    </form>
  )
}
