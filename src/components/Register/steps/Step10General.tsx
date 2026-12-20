import { useTranslation } from "react-i18next";
import type { FormData } from '../types';
import { TEXTAREA_CLASS } from "./field-classes";
import { YesNoChoice } from "./YesNoChoice";

interface Props {
  data: FormData;
  onChange: (patch: Partial<FormData>) => void;
}

interface DocRule {
  id: "qcDocs" | "craDocs" | "salesTax";
  enabledKey: keyof FormData;
  noteKey: keyof FormData;
}

const CANADIAN_DOC_RULES: DocRule[] = [
  {
    id: "qcDocs",
    enabledKey: "qcDocsEnabled",
    noteKey: "qcDocsNote",
  },
  {
    id: "craDocs",
    enabledKey: "craDocsEnabled",
    noteKey: "craDocsNote",
  },
  {
    id: "salesTax",
    enabledKey: "salesTaxEnabled",
    noteKey: "salesTaxNote",
  },
];

export function Step10General({ data, onChange }: Props) {
  const { t } = useTranslation(["register", "common"]);
  const isCanada = data.country === "CANADA";

  return (
    <div className="flex flex-col gap-8">
      {/* The "come down to your location" question was removed (step2, 2026-10-15). */}
      {!isCanada && (
        <p className="text-sm text-muted-foreground">
          {t("general.nothing")}
        </p>
      )}

      {/* Canadian-only doc/tax rules */}
      {isCanada &&
        CANADIAN_DOC_RULES.map((rule) => (
          <div key={rule.enabledKey} className="flex flex-col gap-3">
            <p className="text-sm font-medium text-foreground">{t(`general.${rule.id}`)}</p>
            <YesNoChoice
              value={data[rule.enabledKey] as boolean | null}
              onYes={() => onChange({ [rule.enabledKey]: true } as Partial<FormData>)}
              onNo={() => onChange({ [rule.enabledKey]: false, [rule.noteKey]: "" } as Partial<FormData>)}
            />

            {data[rule.enabledKey] === true && (
              <div className="pl-1">
                <textarea
                  value={data[rule.noteKey] as string}
                  onChange={(e) =>
                    onChange({ [rule.noteKey]: e.target.value } as Partial<FormData>)
                  }
                  placeholder={t("general.notePlaceholder")}
                  className={TEXTAREA_CLASS}
                />
              </div>
            )}
          </div>
        ))}
    </div>
  );
}
