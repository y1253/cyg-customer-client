import { useTranslation } from "react-i18next";
import type { FormData } from '../types';
import { YesNoChoice } from "./YesNoChoice";
import { CycleWithNote } from "./CycleWithNote";

interface Props {
  data: FormData;
  onChange: (patch: Partial<FormData>) => void;
}

interface RuleConfig {
  id: "invoicing" | "statements" | "collection" | "report";
  enabledKey: keyof FormData;
  startDateKey: keyof FormData;
  cycleTypeKey: keyof FormData;
  cycleKey: keyof FormData;
  cycleDayKey: keyof FormData;
  cycleNthKey: keyof FormData;
  noteKey: keyof FormData;
  idPrefix: string;
}

const RULES: RuleConfig[] = [
  {
    id: "invoicing",
    enabledKey: "arInvoicingEnabled",
    startDateKey: "arInvoicingStartDate",
    cycleTypeKey: "arInvoicingCycleType",
    cycleKey: "arInvoicingCycle",
    cycleDayKey: "arInvoicingCycleDay",
    cycleNthKey: "arInvoicingCycleNth",
    noteKey: "arInvoicingNote",
    idPrefix: "ar-inv",
  },
  {
    id: "statements",
    enabledKey: "arStatementsEnabled",
    startDateKey: "arStatementsStartDate",
    cycleTypeKey: "arStatementsCycleType",
    cycleKey: "arStatementsCycle",
    cycleDayKey: "arStatementsCycleDay",
    cycleNthKey: "arStatementsCycleNth",
    noteKey: "arStatementsNote",
    idPrefix: "ar-stmt",
  },
  {
    id: "collection",
    enabledKey: "arCollectionEnabled",
    startDateKey: "arCollectionStartDate",
    cycleTypeKey: "arCollectionCycleType",
    cycleKey: "arCollectionCycle",
    cycleDayKey: "arCollectionCycleDay",
    cycleNthKey: "arCollectionCycleNth",
    noteKey: "arCollectionNote",
    idPrefix: "ar-col",
  },
  {
    id: "report",
    enabledKey: "arReportEnabled",
    startDateKey: "arReportStartDate",
    cycleTypeKey: "arReportCycleType",
    cycleKey: "arReportCycle",
    cycleDayKey: "arReportCycleDay",
    cycleNthKey: "arReportCycleNth",
    noteKey: "arReportNote",
    idPrefix: "ar-rep",
  },
];

export function Step8Receivables({ data, onChange }: Props) {
  const { t } = useTranslation(["register", "common"]);
  return (
    <div className="flex flex-col gap-8">
      {RULES.map((rule) => {
        const enabled = data[rule.enabledKey] as boolean | null;
        return (
          <div key={rule.idPrefix} className="flex flex-col gap-3">
            <p className="text-sm font-medium text-foreground">{t(`receivables.${rule.id}`)}</p>

            <YesNoChoice
              value={enabled}
              onYes={() => onChange({ [rule.enabledKey]: true } as Partial<FormData>)}
              onNo={() => onChange({ [rule.enabledKey]: false } as Partial<FormData>)}
            />

            {enabled === true && (
              <CycleWithNote data={data} onChange={onChange} config={rule} />
            )}
          </div>
        );
      })}
    </div>
  );
}
