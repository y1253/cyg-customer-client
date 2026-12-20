import { useState, type FormEvent } from 'react'
import { Loader2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { Contact } from '@/api/contacts'
import { Button } from '@/components/ui/button'
import { DialogClose, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useSaveContact } from '@/hooks/contacts/useSaveContact'
import { formatPhone } from '@/lib/portal-format'

export function ContactForm({ contact, onDone }: { contact: Contact | null; onDone: () => void }) {
  const { t } = useTranslation(['dashboard', 'common'])
  const save = useSaveContact()
  const [name, setName] = useState(contact?.name ?? '')
  const [phone, setPhone] = useState(contact?.phone ? formatPhone(contact.phone) : '')
  const [email, setEmail] = useState(contact?.email ?? '')
  const [note, setNote] = useState(contact?.note ?? '')

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return
    save.mutate(
      {
        id: contact?.id ?? null,
        input: {
          name: name.trim(),
          phone: phone.trim() || null,
          email: email.trim() || null,
          note: note.trim() || null,
        },
      },
      { onSuccess: onDone },
    )
  }

  return (
    <form onSubmit={submit} className="contents">
      <DialogHeader>
        <DialogTitle>{contact ? t('contacts.editTitle') : t('contacts.addTitle')}</DialogTitle>
        <DialogDescription>{t('contacts.formDescription')}</DialogDescription>
      </DialogHeader>
      <div className="grid gap-4">
        <div className="grid gap-1.5">
          <Label htmlFor="contact-name">{t('contacts.name')}</Label>
          <Input id="contact-name" autoFocus maxLength={120} value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="contact-phone">{t('contacts.phone')}</Label>
          <Input
            id="contact-phone"
            type="tel"
            inputMode="tel"
            placeholder={t('contacts.phonePlaceholder')}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="contact-email">{t('contacts.email')}</Label>
          <Input id="contact-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="contact-note">{t('contacts.note')}</Label>
          <Textarea
            id="contact-note"
            rows={2}
            maxLength={2000}
            placeholder={t('contacts.notePlaceholder')}
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </div>
        {save.error && (
          <p role="alert" className="text-sm text-destructive">
            {save.error.message}
          </p>
        )}
      </div>
      <DialogFooter>
        <DialogClose render={<Button type="button" variant="outline" />}>{t('common:actions.cancel')}</DialogClose>
        <Button type="submit" disabled={save.isPending || !name.trim()} className="bg-brand text-white hover:bg-brand/85">
          {save.isPending && <Loader2 className="size-4 animate-spin" />}
          {t('common:actions.save')}
        </Button>
      </DialogFooter>
    </form>
  )
}
