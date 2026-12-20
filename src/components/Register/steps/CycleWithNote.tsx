import { useTranslation } from "react-i18next";
import { Label } from "@/components/ui/label";
import type { FormData } from "../types";
import { CyclePicker } from "./CyclePicker";
import { cycleFrom, cyclePatch, type CycleKeys } from "./cycle-fields";
import { TEXTAREA_CLASS } from "./field-classes";

/** A schedule's fields plus where its note lives and the ids' prefix. */
export interface CycleWithNoteConfig extends CycleKeys {
  noteKey: keyof FormData;
  idPrefix: string;
}

interface CycleWithNoteProps {
  data: FormData;
  onChange: (patch: Partial<FormData>) => void;
  config: CycleWithNoteConfig;
}

/** A `CyclePicker` with the optional note under it (receivables, payroll). */
export function CycleWithNote({ data, onChange, config }: CycleWithNoteProps) {
  const { t } = useTranslation(["register", "common"]);
  return (
    <CyclePicker
      className="pl-1"
      idPrefix={config.idPrefix}
      value={cycleFrom(data, config)}
      onChange={(patch) => onChange(cyclePatch(config, patch))}
    >
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={`${config.idPrefix}-note`}>
          {t("schedule.note")} <span className="text-muted-foreground font-normal">{t("schedule.optionalParen")}</span>
        </Label>
        <textarea
          id={`${config.idPrefix}-note`}
          value={data[config.noteKey] as string}
          onChange={(e) => onChange({ [config.noteKey]: e.target.value } as Partial<FormData>)}
          placeholder={t("schedule.notePlaceholder")}
          className={TEXTAREA_CLASS}
        />
      </div>
    </CyclePicker>
  );
}
