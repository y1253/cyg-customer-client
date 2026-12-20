import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Package, Pencil, RotateCcw, Search } from 'lucide-react'
import type { Product, ProductSource } from '@/api/bookkeeping/products'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { useClosingValue } from '@/hooks/useClosingValue'
import { useProducts } from '@/hooks/useProducts'
import { useResetProductRule } from '@/hooks/products/useResetProductRule'
import { currentLocale } from '@/i18n'
import { money } from '@/lib/money'
import { cn } from '@/lib/utils'
import { ErrorText } from '@/components/common/ErrorText'
import { ProductForm } from './ProductForm'

type Filter = 'ALL' | ProductSource

/** The filter chips; each label is `names:products.filter.<id>`. */
const FILTERS: Filter[] = ['ALL', 'rule', 'memory', 'parent']

/** Each source's badge colour; its label is `names:products.source.<source>`. */
const SOURCE_CLASS: Record<ProductSource, string> = {
  rule: 'bg-brand/10 text-brand',
  memory: 'bg-sky-100 text-sky-800',
  parent: 'bg-muted text-muted-foreground',
}

/**
 * The Products tab: every item read off the customer's receipts, with the category its rows
 * are in. The AI chooses a category the first time any receipt has an item (remembered, so
 * it is never asked again); Edit saves the customer's own category, which wins from then on
 * — their existing rows of that item move at once, and every later receipt follows it.
 */
export function Products() {
  const { t } = useTranslation(['names', 'common'])
  const products = useProducts()
  const reset = useResetProductRule()
  const [editing, setEditing] = useState<Product | null>(null)
  const shownEditing = useClosingValue(editing)
  const [filter, setFilter] = useState<Filter>('ALL')
  const [query, setQuery] = useState('')

  const q = query.trim().toLowerCase()
  const matching = useMemo(
    () =>
      (products.data ?? []).filter(
        (p) => !q || p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q),
      ),
    [products.data, q],
  )
  const count = (f: Filter) => (f === 'ALL' ? matching.length : matching.filter((p) => p.source === f).length)
  const shown = filter === 'ALL' ? matching : matching.filter((p) => p.source === filter)
  const error = products.error ?? reset.error

  return (
    <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-black/5">
      <div className="border-b px-5 py-4">
        <h2 className="font-semibold text-[#0B1C2C]">{t('products.title')}</h2>
        <p className="text-sm text-muted-foreground">{t('products.intro')}</p>
      </div>

      <div className="flex flex-col gap-3 border-b px-5 py-3 sm:flex-row sm:items-center">
        <div className="relative w-full shrink-0 sm:w-64">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('products.search')}
            className="h-9 pl-9"
          />
        </div>
        <div className="flex min-w-0 flex-1 gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:thin]">
          {FILTERS.map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => setFilter(id)}
              className={cn(
                'shrink-0 rounded-full px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors',
                filter === id
                  ? 'bg-[#0B1C2C] text-white'
                  : 'bg-muted text-muted-foreground hover:bg-muted/70 hover:text-foreground',
              )}
            >
              {t(`products.filter.${id}`)} <span className="opacity-70 tabular-nums">{count(id)}</span>
            </button>
          ))}
        </div>
      </div>

      {products.isLoading ? (
        <div className="flex flex-col gap-2 p-5">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-12" />
          ))}
        </div>
      ) : !shown.length ? (
        <div className="px-6 py-14 text-center">
          <span className="mx-auto mb-3 flex size-11 items-center justify-center rounded-full bg-brand/10 text-brand">
            <Package className="size-5" />
          </span>
          <p className="font-medium text-[#0B1C2C]">{q || filter !== 'ALL' ? t('products.nothingMatches') : t('products.none')}</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {q || filter !== 'ALL' ? t('products.tryAnother') : t('products.emptyHelp')}
          </p>
        </div>
      ) : (
        <ul className="divide-y">
          {shown.map((p) => (
            <li key={p.itemKey} className="flex items-center gap-4 px-5 py-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-violet-100 text-violet-700">
                <Package className="size-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-[#0B1C2C]">{p.name}</p>
                <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
                  <Badge className={SOURCE_CLASS[p.source]}>{t(`products.source.${p.source}`)}</Badge>
                  <span className="truncate text-sm text-muted-foreground">{p.category}</span>
                  <span className="text-xs text-muted-foreground/80 tabular-nums">
                    · {t('rows', { count: p.rows, n: p.rows.toLocaleString(currentLocale()) })} · {money(p.total)}
                  </span>
                </div>
              </div>
              <div className="flex shrink-0 gap-1">
                <Button variant="ghost" size="icon-sm" title={t('products.change', { name: p.name })} onClick={() => setEditing(p)}>
                  <Pencil />
                </Button>
                {p.source === 'rule' && (
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    title={p.suggested ? t('products.resetToAi', { category: p.suggested }) : t('resetToDefault')}
                    disabled={reset.isPending && reset.variables?.itemKey === p.itemKey}
                    onClick={() => reset.mutate({ itemKey: p.itemKey })}
                    className="text-muted-foreground"
                  >
                    <RotateCcw />
                  </Button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
      <ErrorText error={error} className="px-5 pb-4" />

      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent>
          {shownEditing && <ProductForm key={shownEditing.itemKey} product={shownEditing} onDone={() => setEditing(null)} />}
        </DialogContent>
      </Dialog>
    </div>
  )
}
