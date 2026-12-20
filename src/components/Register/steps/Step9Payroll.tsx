import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";
import { Label } from "@/components/ui/label";
import type { FormData } from '../types';
import { TEXTAREA_CLASS } from "./field-classes";
import { YesNoChoice } from "./YesNoChoice";
import { CycleWithNote } from "./CycleWithNote";

interface Props {
  data: FormData;
  onChange: (patch: Partial<FormData>) => void;
}

interface CyclePickerConfig {
  startDateKey: keyof FormData;
  cycleTypeKey: keyof FormData;
  cycleKey: keyof FormData;
  cycleDayKey: keyof FormData;
  cycleNthKey: keyof FormData;
  noteKey: keyof FormData;
  idPrefix: string;
}

const PAYROLL_CYCLE_CONFIG: CyclePickerConfig = {
  startDateKey: "payrollStartDate",
  cycleTypeKey: "payrollCycleType",
  cycleKey: "payrollCycle",
  cycleDayKey: "payrollCycleDay",
  cycleNthKey: "payrollCycleNth",
  noteKey: "payrollNote",
  idPrefix: "pr",
};

export function Step9Payroll({ data, onChange }: Props) {
  const { t } = useTranslation(["register", "common"]);
  const isCanada = data.country === 'CANADA';

  return (
    <div className="flex flex-col gap-8">
      {/* Section 1 — Payroll Management */}
      <div className="flex flex-col gap-3">
        <p className="text-sm font-medium text-foreground">{t("payroll.question")}</p>
        <YesNoChoice
          value={data.payrollEnabled}
          onYes={() => onChange({ payrollEnabled: true })}
          onNo={() => onChange({ payrollEnabled: false })}
        />

        {data.payrollEnabled === true && (
          <CycleWithNote data={data} onChange={onChange} config={PAYROLL_CYCLE_CONFIG} />
        )}
      </div>

      {/* Section 2 — Payroll Tax Filing (Canada only) */}
      {isCanada && (
        <div className="flex flex-col gap-3">
          <p className="text-sm font-medium text-foreground">{t("payroll.taxQuestion")}</p>
          <YesNoChoice
            value={data.payrollTaxEnabled}
            onYes={() => onChange({ payrollTaxEnabled: true })}
            onNo={() => onChange({ payrollTaxEnabled: false, payrollTaxCadEnabled: false, payrollTaxQcEnabled: false })}
          />

          {data.payrollTaxEnabled === true && (
            <div className="flex flex-col gap-4 pl-1">
              <div className="flex flex-col gap-1.5">
                <p className="text-sm font-medium text-foreground">{t("payroll.whichType")} <span className="text-xs font-normal text-muted-foreground">{t("payroll.selectOneOrBoth")}</span></p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => onChange({ payrollTaxCadEnabled: !data.payrollTaxCadEnabled })}
                    className={cn(
                      "flex flex-col items-center gap-1 rounded-xl border-2 p-4 text-sm font-medium transition-all",
                      data.payrollTaxCadEnabled
                        ? "border-primary bg-primary/5 text-primary"
                        : "border-border bg-background text-foreground hover:border-primary/40 hover:bg-muted/30",
                    )}
                  >
                    🍁 {t("payroll.canadian")}
                  </button>
                  <button
                    type="button"
                    onClick={() => onChange({ payrollTaxQcEnabled: !data.payrollTaxQcEnabled })}
                    className={cn(
                      "flex flex-col items-center gap-1 rounded-xl border-2 p-4 text-sm font-medium transition-all",
                      data.payrollTaxQcEnabled
                        ? "border-primary bg-primary/5 text-primary"
                        : "border-border bg-background text-foreground hover:border-primary/40 hover:bg-muted/30",
                    )}
                  >
                    🏙️ {t("payroll.quebec")}
                  </button>
                </div>
              </div>

              {data.payrollTaxCadEnabled && (
                <div className="flex flex-col gap-2">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">🍁 {t("payroll.canadianSchedule")}</p>
                  <div className="flex flex-col gap-1.5 pl-1">
                    <Label htmlFor="pr-tax-note">{t("schedule.note")} <span className="text-muted-foreground font-normal">{t("schedule.optionalParen")}</span></Label>
                    <textarea
                      id="pr-tax-note"
                      value={data.payrollTaxNote as string}
                      onChange={(e) => onChange({ payrollTaxNote: e.target.value })}
                      placeholder={t("schedule.notePlaceholder")}
                      className={TEXTAREA_CLASS}
                    />
                  </div>
                </div>
              )}
              {data.payrollTaxQcEnabled && (
                <div className="flex flex-col gap-2">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">🏙️ {t("payroll.quebecSchedule")}</p>
                  <div className="flex flex-col gap-1.5 pl-1">
                    <Label htmlFor="pr-tax-qc-note">{t("schedule.note")} <span className="text-muted-foreground font-normal">{t("schedule.optionalParen")}</span></Label>
                    <textarea
                      id="pr-tax-qc-note"
                      value={data.payrollTaxQcNote as string}
                      onChange={(e) => onChange({ payrollTaxQcNote: e.target.value })}
                      placeholder={t("schedule.notePlaceholder")}
                      className={TEXTAREA_CLASS}
                    />
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Section 3 — Payroll Year End (Canada only) */}
      {isCanada && (
        <div className="flex flex-col gap-3">
          <p className="text-sm font-medium text-foreground">{t("payroll.yearEndQuestion")}</p>
          <YesNoChoice
            value={data.payrollYearEndEnabled}
            onYes={() => onChange({ payrollYearEndEnabled: true })}
            onNo={() =>
              onChange({
                payrollYearEndEnabled: false,
                payrollYearEndRl1: false,
                payrollYearEndT4: false,
                payrollYearEndCnesst: false,
              })
            }
          />

          {data.payrollYearEndEnabled === true && (
            <div className="flex flex-col gap-3 pl-1">
              <p className="text-xs text-muted-foreground">{t("payroll.yearEndHint")}</p>
              {(
                [
                  { id: "rl1", key: "payrollYearEndRl1" as keyof FormData },
                  { id: "t4", key: "payrollYearEndT4" as keyof FormData },
                  { id: "cnesst", key: "payrollYearEndCnesst" as keyof FormData },
                ] as const
              ).map(({ id, key }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => onChange({ [key]: !data[key] } as Partial<FormData>)}
                  className={cn(
                    "flex items-center gap-3 rounded-xl border-2 px-4 py-3 text-sm font-medium text-left transition-all",
                    data[key]
                      ? "border-primary bg-primary/5 text-primary"
                      : "border-border bg-background text-foreground hover:border-primary/40 hover:bg-muted/30",
                  )}
                >
                  <span className="text-base">{data[key] ? "✓" : "○"}</span>
                  {t(`payroll.yearEnd.${id}`)}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
