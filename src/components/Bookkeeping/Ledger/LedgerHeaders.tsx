import { useState, type DragEvent, type PointerEvent } from 'react'
import { useTranslation } from 'react-i18next'
import type { CustomColumn } from '@/api/customColumns'
import { type FixedColumn, type LedgerColumns } from '@/hooks/useLedgerColumns'
import { useTableControls } from '@/lib/table-sort'
import { rulesText } from '@/lib/custom-columns'
import { cn } from '@/lib/utils'
import { ColumnHeader } from '../ColumnHeader'
import { MD, PHONE, customIdOf, edgeClass, isCustom } from './ledger-columns'

/** The fixed columns' kinds; their labels are `ledger:columns.<id>`. */
const FIXED_KINDS: Record<string, 'text' | 'number' | 'date'> = {
  date: 'date',
  name: 'text',
  description: 'text',
  product: 'text',
  amount: 'number',
  debit: 'text',
  credit: 'text',
  statement: 'text',
}

const COLUMN_MIME = 'application/x-cyg-ledger-column'

/**
 * step8 (`custom.png`): the headers in the customer's order. Each sorts / filters as before
 * (`ColumnHeader`); drag a header onto another to put it before that one; drag its right
 * edge to make it wider or narrower. Both are remembered in this browser.
 */
export function LedgerHeaders({
  layout,
  controls,
  customById,
  onEditColumn,
}: {
  layout: LedgerColumns
  controls: ReturnType<typeof useTableControls>
  customById: Map<number, CustomColumn>
  /** step9 part 3: a custom column's header → "Edit column…". */
  onEditColumn: (id: number) => void
}) {
  const { t: tr } = useTranslation(['ledger', 'common'])
  const [over, setOver] = useState<string | null>(null)
  const resize = (id: string) => (e: PointerEvent<HTMLSpanElement>) => {
    e.preventDefault()
    e.stopPropagation()
    const startX = e.clientX
    let startW = layout.widthOf(id)
    if (layout.fit) {
      // step9: leaving the fitted layout — every column keeps the width it has on screen.
      const cells = Array.from(e.currentTarget.closest('tr')?.children ?? []) as HTMLElement[]
      const measured = Object.fromEntries(
        layout.order.map((c, i) => [c, cells[i]?.getBoundingClientRect().width || layout.widthOf(c)]),
      )
      layout.freeze(measured)
      startW = measured[id]
    }
    const onMove = (ev: globalThis.PointerEvent) => layout.setWidth(id, startW + ev.clientX - startX)
    const onUp = () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      document.body.style.removeProperty('cursor')
    }
    document.body.style.cursor = 'col-resize'
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
  }
  const dragProps = (id: string) => ({
    draggable: true,
    onDragStart: (e: DragEvent<HTMLTableCellElement>) => {
      e.dataTransfer.setData(COLUMN_MIME, id)
      e.dataTransfer.effectAllowed = 'move'
    },
    onDragOver: (e: DragEvent<HTMLTableCellElement>) => {
      if (!e.dataTransfer.types.includes(COLUMN_MIME)) return
      e.preventDefault()
      e.dataTransfer.dropEffect = 'move'
      if (over !== id) setOver(id)
    },
    onDragLeave: () => setOver((o) => (o === id ? null : o)),
    onDrop: (e: DragEvent<HTMLTableCellElement>) => {
      const from = e.dataTransfer.getData(COLUMN_MIME)
      setOver(null)
      if (from && from !== id) {
        e.preventDefault()
        layout.move(from, id)
      }
    },
  })
  return (
    <>
      {layout.order.map((id) => {
        const col = isCustom(id) ? customById.get(customIdOf(id)) : undefined
        const fixed = FIXED_KINDS[id]
        const label = col?.name ?? (fixed ? tr(`columns.${id as FixedColumn}`) : '')
        // step8 (2026-12-20, request #27): a DATE column filters by a date range.
        const kind = col
          ? col.type === 'NUMBER'
            ? 'number'
            : col.type === 'DATE'
              ? 'date'
              : 'text'
          : (fixed ?? 'text')
        return (
          <ColumnHeader
            key={id}
            column={id}
            label={label}
            kind={kind}
            align={id === 'amount' ? 'end' : 'start'}
            controls={controls}
            title={`${col ? `${rulesText(col)} — ` : ''}${tr('table.headerTitle', { label: label.toLowerCase() })}`}
            className={cn(
              'relative md:cursor-grab',
              id in PHONE ? '' : MD,
              id === 'amount' && 'text-right',
              edgeClass(layout.order, id),
              over === id && 'shadow-[inset_3px_0_0_var(--color-brand)]',
            )}
            thProps={dragProps(id)}
            onEdit={col && (() => onEditColumn(col.id))}
            rules={col && `${rulesText(col)}${col.required ? ` · ${tr('table.requiredLower')}` : ''}`}
          >
            <span
              onPointerDown={resize(id)}
              onClick={(e) => e.stopPropagation()}
              className="absolute top-0 right-0 hidden h-full w-2 cursor-col-resize hover:bg-brand/30 md:block"
              aria-hidden
            />
          </ColumnHeader>
        )
      })}
    </>
  )
}
