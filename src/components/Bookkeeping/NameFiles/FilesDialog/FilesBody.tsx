import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ChevronRight, CreditCard, FileText, Folder, Inbox, Landmark } from 'lucide-react'
import { type Attachment } from '@/api/attachments'
import { unreadable } from '@/api/bookkeeping/statements'
import { RereadAllFiles } from '../RereadAllFiles'
import { DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useAttachmentActions } from '@/hooks/attachments/useAttachmentActions'
import { useAttachments } from '@/hooks/attachments/useAttachments'
import { useNameFolders } from '@/hooks/name-files/useNameFolders'
import { fmtDay } from '@/lib/attachment-labels'
import { BUCKET_LABEL, countsByName, EMPTY_COUNTS, filesIn, filesOfBucket, folderPath, nameKey, subfoldersIn, UNSORTED, type BucketFilter } from '@/lib/name-files'
import { TransactionPicker } from '../../TransactionPicker'
import { CountPills } from '../CountPills'
import { EmailDialog } from '../EmailDialog'
import { FileRow } from '../FileRow'
import { MoveFileDialog } from '../MoveFileDialog'
import { ErrorText } from '@/components/common/ErrorText'
import { Spinner } from '@/components/common/Spinner'
import { AddFiles } from './AddFiles'
import { Breadcrumb } from './Breadcrumb'
import { Chip } from './Chip'
import { Subfolders } from './Subfolders'
import type { FilesTarget } from './types'

export function FilesBody({
  target,
  onViewTransaction,
  onOpenStatement,
}: {
  target: FilesTarget
  onViewTransaction?: (transactionId: number) => void
  onOpenStatement?: (statementId: number) => void
}) {
  const { t } = useTranslation(['ledger', 'common'])
  const attachments = useAttachments()
  const folders = useNameFolders()
  const { attach } = useAttachmentActions()
  const files = attachments.data ?? []
  const [picking, setPicking] = useState<Attachment | null>(null)
  const [moving, setMoving] = useState<Attachment | null>(null)
  const [emailOf, setEmailOf] = useState<number | null>(null)
  const [focus, setFocus] = useState<number | null>(null)

  // The name this window is about ('' = Unsorted); null = the whole book (a bucket list).
  const name = target.kind === 'name' ? target.name : target.kind === 'account' ? target.account.name : null
  const key = name === null ? null : name ? nameKey(name) : UNSORTED
  const [filter, setFilter] = useState<BucketFilter>(
    target.kind === 'name' ? (target.filter ?? null) : target.kind === 'bucket' ? target.bucket : null,
  )
  const [folderId, setFolderId] = useState<number | null>(null)
  const isName = target.kind === 'name'
  const counts = key === null ? null : (countsByName(files).get(key) ?? EMPTY_COUNTS)

  const list =
    key === null
      ? filesOfBucket(files, null, filter ?? 'ERROR')
      : filter
        ? filesOfBucket(files, key, filter)
        : filesIn(files, key, folderId)
  const subfolders = key !== null && !filter ? subfoldersIn(folders.data ?? [], key, folderId) : []
  const path = folderPath(folders.data ?? [], folderId)

  const title =
    target.kind === 'bucket'
      ? BUCKET_LABEL[target.bucket]
      : target.kind === 'account'
        ? target.account.name
        : name || t('files.unsorted')
  const Icon = target.kind === 'account' ? (target.account.card ? CreditCard : Landmark) : key === UNSORTED ? Inbox : Folder

  const row = (a: Attachment) => (
    <FileRow
      key={a.id}
      a={a}
      showName={key === null}
      defaultOpen={focus === a.id || (key === null && filter === 'ERROR' && list.length === 1)}
      onViewTransaction={onViewTransaction}
      onPick={setPicking}
      onEmail={(f) => setEmailOf(f.id)}
      onMove={setMoving}
    />
  )

  return (
    <>
      <DialogHeader>
        <DialogTitle className="flex items-center gap-2 pr-6">
          <Icon className="size-5 shrink-0 text-brand" />
          <span className="truncate">{title}</span>
          {counts && <CountPills counts={counts} onPick={(b) => (setFilter(b), setFolderId(null))} />}
        </DialogTitle>
        <DialogDescription>
          {target.kind === 'bucket'
            ? t(`files.help.${target.bucket}`)
            : target.kind === 'account'
              ? t('files.help.account')
              : key === UNSORTED
                ? t('files.help.unsorted')
                : t('files.help.name')}
        </DialogDescription>
        {/* "Read all again" where the unrecognised files are: the error list and Unsorted. */}
        {(filter === 'ERROR' || key === UNSORTED) && <RereadAllFiles files={list} />}
      </DialogHeader>

      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto pr-1">
        {target.kind === 'account' && (
          <section className="flex flex-col gap-1.5">
            <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              {t('files.statements', { count: target.account.statements.length })}
            </h3>
            <ul className="flex flex-col gap-1.5">
              {target.account.statements.map((s) => (
                <li key={s.id}>
                  <button
                    type="button"
                    disabled={!onOpenStatement || s.status !== 'DONE'}
                    onClick={() => onOpenStatement?.(s.id)}
                    className="flex w-full min-w-0 items-center gap-2.5 rounded-xl bg-white px-3 py-2.5 text-left ring-1 ring-black/5 enabled:hover:bg-brand/5 disabled:cursor-default"
                    title={s.status === 'DONE' ? t('files.seeStatement') : undefined}
                  >
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                      <FileText className="size-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-[#0B1C2C]">{s.label || s.filename}</span>
                      <span className="block truncate text-xs text-muted-foreground">
                        {fmtDay(s.periodEnd)} ·{' '}
                        {s.status === 'DONE'
                          ? t('files.transactions', { count: s.transactionCount })
                          : unreadable(s)
                            ? (s.error ?? t('files.couldNotRead'))
                            : t('files.notRead')}
                      </span>
                    </span>
                    {s.status === 'DONE' && <ChevronRight className="size-4 shrink-0 text-muted-foreground" />}
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}

        {isName && (
          <div className="flex flex-wrap items-center gap-1.5">
            <Chip active={filter === null} onClick={() => setFilter(null)}>
              {t('files.all')}
            </Chip>
            {(['RELATED', 'DOCUMENT', 'ERROR'] as const).map((b) => (
              <Chip key={b} active={filter === b} tone={b} onClick={() => (setFilter(b), setFolderId(null))}>
                {BUCKET_LABEL[b]}
              </Chip>
            ))}
          </div>
        )}

        {isName && !filter && (
          <Breadcrumb
            root={title}
            path={path.map((f) => ({ id: f.id, title: f.title }))}
            onGo={setFolderId}
          />
        )}

        {isName && !filter && (
          <Subfolders
            nameForApi={name || null}
            nameKey={key ?? UNSORTED}
            parentId={folderId}
            folders={subfolders}
            onOpen={setFolderId}
          />
        )}

        {attachments.isLoading ? (
          <Spinner />
        ) : list.length ? (
          <ul className="flex flex-col gap-1.5">{list.map(row)}</ul>
        ) : (
          (target.kind !== 'account' || filter) && (
            <p className="py-6 text-center text-sm text-muted-foreground">
              {filter ? t('files.emptyList') : t('files.emptyFolder')}
            </p>
          )
        )}
        <ErrorText error={attachments.error} />
      </div>

      {isName && <AddFiles name={name || null} folderId={filter ? null : folderId} />}

      <TransactionPicker
        attachment={picking}
        pending={attach.isPending}
        onOpenChange={(o) => !o && setPicking(null)}
        onPick={(transactionId) =>
          picking && attach.mutate({ id: picking.id, transactionId }, { onSuccess: () => setPicking(null) })
        }
      />
      <MoveFileDialog attachment={moving} onOpenChange={(o) => !o && setMoving(null)} />
      <EmailDialog
        attachmentId={emailOf}
        onOpenChange={(o) => !o && setEmailOf(null)}
        onOpenFile={(id) => {
          setEmailOf(null)
          setFilter(null)
          const f = files.find((x) => x.id === id)
          setFolderId(f?.folderId ?? null)
          setFocus(id)
        }}
      />
    </>
  )
}
