import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MonthDaySelect } from "@/components/ui/MonthDaySelect";
import { CYCLE_TYPES, monthDayLabel, monthName, monthNames, ordinalNames, weekdayName, weekdayNames } from "@/lib/cycle";
import { cn } from "@/lib/utils";
import type { CycleValue } from "./cycle-fields";
import { SELECT_CLASS } from "./field-classes";

interface CyclePickerProps {
  value: CycleValue;
  /** Only the fields that changed. */
  onChange: (patch: Partial<CycleValue>) => void;
  /** Prefix of every field's id (`<prefix>-start-date` …). */
  idPrefix: string;
  className?: string;
  /**
   * The "Which / Weekday" and "Month / Day" pairs without ids on their fields — how the
   * per-account pickers have always rendered.
   */
  plainLabels?: boolean;
  /** More fields after the cycle (a note). */
  children?: ReactNode;
}

/** A recurring schedule: starting date, how often, and on which day. */
export function CyclePicker({ value, onChange, idPrefix, className, plainLabels, children }: CyclePickerProps) {
  const { t } = useTranslation(["register", "common"]);
  const { cycleType, cycle } = value;
  const cycleDay = String(value.cycleDay ?? 1);
  const cycleNth = String(value.cycleNth ?? 1);
  const pairId = (suffix: string) => (plainLabels ? undefined : `${idPrefix}-${suffix}`);

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={`${idPrefix}-start-date`}>{t("schedule.startDate")}</Label>
        <Input
          id={`${idPrefix}-start-date`}
          type="date"
          value={value.startDate}
          onChange={(e) => onChange({ startDate: e.target.value })}
        />
        <p className="text-xs text-muted-foreground">{t("schedule.backfill")}</p>
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={`${idPrefix}-cycle-type`}>{t("schedule.repeat")}</Label>
        <select
          id={`${idPrefix}-cycle-type`}
          value={cycleType}
          onChange={(e) =>
            onChange({
              cycleType: e.target.value,
              cycleDay: e.target.value === "WEEKLY_DAY" ? 1 : null,
              cycleNth: null,
              cycle: 30,
            })
          }
          className={SELECT_CLASS}
        >
          {CYCLE_TYPES.map((c) => (
            <option key={c} value={c}>{t(`schedule.types.${c}`)}</option>
          ))}
        </select>
      </div>

      {cycleType === "DAYS" && (
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`${idPrefix}-cycle-days`}>{t("schedule.everyDays")}</Label>
          <Input
            id={`${idPrefix}-cycle-days`}
            type="number"
            min={1}
            value={cycle}
            onChange={(e) => onChange({ cycle: Number(e.target.value) || 30 })}
            placeholder="30"
          />
          <p className="text-xs text-muted-foreground">{t("schedule.firstDue", { count: cycle || 30 })}</p>
        </div>
      )}

      {cycleType === "MONTHLY_DATE" && (
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`${idPrefix}-cycle-date`}>{t("schedule.dayOfMonth")}</Label>
          <MonthDaySelect
            id={`${idPrefix}-cycle-date`}
            value={cycleDay}
            onChange={(v) => onChange({ cycleDay: v })}
          />
          <p className="text-xs text-muted-foreground">
            {t("schedule.repeatsMonthly", { day: monthDayLabel(cycleDay) })}
          </p>
        </div>
      )}

      {cycleType === "WEEKLY_DAY" && (
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`${idPrefix}-cycle-weekday`}>{t("schedule.dayOfWeek")}</Label>
          <select
            id={`${idPrefix}-cycle-weekday`}
            value={cycleDay}
            onChange={(e) => onChange({ cycleDay: Number(e.target.value) })}
            className={SELECT_CLASS}
          >
            {weekdayNames().map((d, i) => (
              <option key={i} value={i}>{d}</option>
            ))}
          </select>
          <p className="text-xs text-muted-foreground">{t("schedule.repeatsWeekly", { weekday: weekdayName(Number(cycleDay)) })}</p>
        </div>
      )}

      {cycleType === "MONTHLY_WEEKDAY" && (
        <div className="flex flex-col gap-3">
          <div className="flex gap-3">
            <div className="flex flex-col gap-1.5 flex-1">
              <Label htmlFor={pairId("cycle-nth")}>{t("schedule.which")}</Label>
              <select
                id={pairId("cycle-nth")}
                value={cycleNth}
                onChange={(e) => onChange({ cycleNth: Number(e.target.value) })}
                className={SELECT_CLASS}
              >
                {ordinalNames().map((o, i) => (
                  <option key={i + 1} value={i + 1}>{o}</option>
                ))}
              </select>
            </div>
            <div className="flex flex-col gap-1.5 flex-1">
              <Label htmlFor={pairId("cycle-mwd")}>{t("schedule.weekday")}</Label>
              <select
                id={pairId("cycle-mwd")}
                value={cycleDay}
                onChange={(e) => onChange({ cycleDay: Number(e.target.value) })}
                className={SELECT_CLASS}
              >
                {weekdayNames().map((d, i) => (
                  <option key={i} value={i}>{d}</option>
                ))}
              </select>
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            {t("schedule.repeatsNthWeekday", { nth: ordinalNames()[Number(cycleNth) - 1], weekday: weekdayName(Number(cycleDay)) })}
          </p>
        </div>
      )}

      {cycleType === "QUARTERLY" && (
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`${idPrefix}-cycle-quarterly`}>{t("schedule.dayOfMonth")}</Label>
          <MonthDaySelect
            id={`${idPrefix}-cycle-quarterly`}
            value={cycleDay}
            onChange={(v) => onChange({ cycleDay: v })}
          />
          <p className="text-xs text-muted-foreground">
            {t("schedule.repeatsQuarterly", { day: monthDayLabel(cycleDay) })}
          </p>
        </div>
      )}

      {cycleType === "YEARLY" && (
        <div className="flex flex-col gap-3">
          <div className="flex gap-3">
            <div className="flex flex-col gap-1.5 flex-1">
              <Label htmlFor={pairId("cycle-yearly-month")}>{t("schedule.month")}</Label>
              <select
                id={pairId("cycle-yearly-month")}
                value={cycleNth}
                onChange={(e) => onChange({ cycleNth: Number(e.target.value) })}
                className={SELECT_CLASS}
              >
                {monthNames().map((m, i) => (
                  <option key={i + 1} value={i + 1}>{m}</option>
                ))}
              </select>
            </div>
            <div className="flex flex-col gap-1.5 flex-1">
              <Label htmlFor={pairId("cycle-yearly-day")}>{t("schedule.day")}</Label>
              <MonthDaySelect
                id={pairId("cycle-yearly-day")}
                value={cycleDay}
                onChange={(v) => onChange({ cycleDay: v })}
              />
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            {t("schedule.repeatsYearly", { month: monthName(Number(cycleNth) - 1), day: monthDayLabel(cycleDay) })}
          </p>
        </div>
      )}
      {children}
    </div>
  );
}
