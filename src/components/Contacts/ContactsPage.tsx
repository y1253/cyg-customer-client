import { useState } from 'react'
import { BookUser, Mail, Pencil, Phone, Plus, Trash2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { Contact } from '@/api/contacts'
import { PageHeader } from '@/components/Dashboard/PageHeader'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useContacts } from '@/hooks/contacts/useContacts'
import { currentLocale } from '@/i18n'
import { formatPhone } from '@/lib/portal-format'
import { ErrorText } from '@/components/common/ErrorText'
import { ContactForm } from './ContactForm'
import { RemoveContactDialog } from './RemoveContactDialog'

const fmtDate = (iso: string | null) =>
  iso
    ? new Date(iso).toLocaleDateString(currentLocale(), { month: 'short', day: 'numeric', year: 'numeric' })
    : '—'

/**
 * step12c: the Contacts tab — people the AI assistant calls or texts for the customer. The AI
 * adds them when the customer names someone ("call 514… and tell him…" → "what's his name?"),
 * so next time "call John" works. The customer can add, edit and remove them here too.
 */
export function ContactsPage() {
  const { t } = useTranslation(['dashboard', 'common'])
  const contacts = useContacts()
  const [editing, setEditing] = useState<Contact | 'new' | null>(null)
  const [removing, setRemoving] = useState<Contact | null>(null)
  const list = contacts.data ?? []

  return (
    <>
      <PageHeader
        title={t('contacts.title')}
        description={t('contacts.description')}
        actions={
          <Button className="h-10 gap-2 rounded-lg bg-brand px-4 text-white hover:bg-brand/85" onClick={() => setEditing('new')}>
            <Plus className="size-4" />
            {t('contacts.add')}
          </Button>
        }
      />

      {contacts.error ? (
        <ErrorText>{contacts.error.message}</ErrorText>
      ) : contacts.isPending ? (
        <div className="space-y-2">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
      ) : !list.length ? (
        <div className="rounded-2xl bg-white px-6 py-16 text-center ring-1 ring-black/5">
          <BookUser className="mx-auto size-8 text-brand" />
          <p className="mt-3 font-medium text-[#0B1C2C]">{t('contacts.emptyTitle')}</p>
          <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
            {t('contacts.emptyText')}
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-black/5">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-4">{t('contacts.name')}</TableHead>
                <TableHead>{t('contacts.phone')}</TableHead>
                <TableHead className="hidden md:table-cell">{t('contacts.email')}</TableHead>
                <TableHead className="hidden sm:table-cell">{t('contacts.lastReached')}</TableHead>
                <TableHead className="w-24 pr-4" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {list.map((c) => (
                <TableRow key={c.id}>
                  <TableCell className="pl-4">
                    <p className="font-medium text-[#0B1C2C]">{c.name}</p>
                    {c.note && <p className="max-w-xs truncate text-xs text-muted-foreground">{c.note}</p>}
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    {c.phone ? (
                      <span className="inline-flex items-center gap-1.5">
                        <Phone className="size-3.5 text-muted-foreground" />
                        {formatPhone(c.phone)}
                      </span>
                    ) : (
                      '—'
                    )}
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    {c.email ? (
                      <span className="inline-flex items-center gap-1.5">
                        <Mail className="size-3.5 text-muted-foreground" />
                        {c.email}
                      </span>
                    ) : (
                      '—'
                    )}
                  </TableCell>
                  <TableCell className="hidden whitespace-nowrap text-muted-foreground sm:table-cell">
                    {fmtDate(c.lastContactedAt)}
                  </TableCell>
                  <TableCell className="pr-4 text-right">
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon" title={t('common:actions.edit')} aria-label={t('common:actions.edit')} onClick={() => setEditing(c)}>
                        <Pencil className="size-4" />
                      </Button>
                      <Button variant="ghost" size="icon" title={t('common:actions.remove')} aria-label={t('common:actions.remove')} onClick={() => setRemoving(c)}>
                        <Trash2 className="size-4 text-destructive" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <Dialog open={editing !== null} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent>
          {editing && (
            <ContactForm
              key={editing === 'new' ? 'new' : editing.id}
              contact={editing === 'new' ? null : editing}
              onDone={() => setEditing(null)}
            />
          )}
        </DialogContent>
      </Dialog>

      <RemoveContactDialog contact={removing} onClose={() => setRemoving(null)} />
    </>
  )
}
