import { useTranslation } from 'react-i18next'
import { billingDate, money, type BillingTransaction, type BillingTransactionStatus } from '@/api/billing'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { cn } from '@/lib/utils'
import { DocLink } from './DocLink'
import { BADGE_TONE, cardName } from './subscription-badges'

const TX_TONE: Record<BillingTransactionStatus, string> = {
  SUCCEEDED: BADGE_TONE.ok,
  FREE: BADGE_TONE.ok,
  FAILED: BADGE_TONE.bad,
  DISPUTED: BADGE_TONE.bad,
  ACTION_REQUIRED: BADGE_TONE.warn,
  REFUNDED: BADGE_TONE.muted,
}

/** Every money event, newest first: paid, failed (why, next try), needs action, refunds. */
export function BillingHistory({ transactions }: { transactions: BillingTransaction[] }) {
  const { t } = useTranslation(['dashboard', 'common'])
  return (
    <div className="grid gap-2">
      <p className="text-sm font-semibold text-[#0B1C2C]">{t('billing.card.history')}</p>
      {transactions.length === 0 ? (
        <p className="rounded-xl bg-muted/50 px-4 py-5 text-center text-sm text-muted-foreground">
          {t('billing.card.empty')}
        </p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t('billing.card.date')}</TableHead>
              <TableHead>{t('billing.card.what')}</TableHead>
              <TableHead className="text-right">{t('billing.card.amount')}</TableHead>
              <TableHead>{t('billing.card.statusCol')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {transactions.map((tx) => (
              <TableRow key={tx.id} className="align-top">
                <TableCell className="whitespace-nowrap">{billingDate(tx.occurredAt)}</TableCell>
                <TableCell className="whitespace-normal">
                  <p>{t(`billing.kind.${tx.kind}`)}</p>
                  {tx.promoCode && <p className="text-xs text-muted-foreground">{tx.promoCode}</p>}
                  {tx.cardBrand && tx.cardLast4 && (
                    <p className="text-xs text-muted-foreground">{cardName(tx.cardBrand, tx.cardLast4)}</p>
                  )}
                </TableCell>
                <TableCell className="text-right tabular-nums">{money(tx.amountCents, tx.currency)}</TableCell>
                <TableCell className="whitespace-normal">
                  <Badge className={cn('rounded-md', TX_TONE[tx.status])}>{t(`billing.txStatus.${tx.status}`)}</Badge>
                  {tx.status === 'FAILED' && tx.failureMessage && (
                    <p className="mt-1 max-w-56 text-xs text-red-700">{tx.failureMessage}</p>
                  )}
                  {tx.status === 'FAILED' && tx.nextRetryAt && (
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {t('billing.card.nextTry', { date: billingDate(tx.nextRetryAt) })}
                    </p>
                  )}
                  <div className="mt-1 flex flex-col gap-0.5 text-xs">
                    {tx.status === 'ACTION_REQUIRED' && tx.hostedInvoiceUrl && (
                      <DocLink href={tx.hostedInvoiceUrl} label={t('billing.card.completePayment')} strong />
                    )}
                    {tx.receiptUrl && <DocLink href={tx.receiptUrl} label={t('billing.card.receipt')} />}
                    {tx.invoicePdfUrl && <DocLink href={tx.invoicePdfUrl} label={t('billing.card.invoice')} />}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  )
}
