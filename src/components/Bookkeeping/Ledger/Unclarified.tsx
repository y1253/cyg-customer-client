import { useTranslation } from 'react-i18next'

/** A row the AI found no payee name for. Nothing is stored — the ledger just says so. */
export function Unclarified() {
  const { t: tr } = useTranslation(['ledger', 'common'])
  return <span className="font-normal text-muted-foreground italic">{tr('unclarified')}</span>
}
