import { useTranslation } from 'react-i18next'
import { type TaxKind } from '@/api/bookkeeping/tax'
import { Input } from '@/components/ui/input'
import { RateField } from './RateField'
import { KINDS, type RateForm, type RuleForm } from './types'

/** A rule's Name, In and Out. */
export function RuleFields({
  rule,
  onChange,
  autoFocus,
  placeholder,
}: {
  rule: RuleForm
  onChange: (rule: RuleForm) => void
  autoFocus?: boolean
  placeholder?: string
}) {
  const { t } = useTranslation(['names', 'common'])
  const setRate = (kind: TaxKind, patch: Partial<RateForm>) =>
    onChange({ ...rule, rates: { ...rule.rates, [kind]: { ...rule.rates[kind], ...patch } } })
  return (
    <div className="grid gap-2">
      <Input
        value={rule.name}
        onChange={(e) => onChange({ ...rule, name: e.target.value })}
        placeholder={placeholder ?? t('agencyDialog.rulePlaceholder')}
        maxLength={191}
        autoFocus={autoFocus}
        aria-label={t('agencyDialog.ruleNameAria')}
        className="bg-white"
      />
      <div className="grid gap-2 sm:grid-cols-2">
        {KINDS.map((kind) => (
          <RateField key={kind} kind={kind} rate={rule.rates[kind]} onChange={(patch) => setRate(kind, patch)} />
        ))}
      </div>
    </div>
  )
}
