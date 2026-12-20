import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";

interface YesNoChoiceProps {
  /** null = not answered yet. */
  value: boolean | null | undefined;
  onYes: () => void;
  onNo: () => void;
}

const CHOICE_CLASS = "flex flex-col items-center gap-2 rounded-xl border-2 p-5 text-sm font-medium transition-all";
const ON = "border-primary bg-primary/5 text-primary";
const OFF = "border-border bg-background text-foreground hover:border-primary/40 hover:bg-muted/30";

/** The wizard's two big Yes / No buttons. */
export function YesNoChoice({ value, onYes, onNo }: YesNoChoiceProps) {
  const { t } = useTranslation(["register", "common"]);
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <button type="button" onClick={onYes} className={cn(CHOICE_CLASS, value === true ? ON : OFF)}>
        <span className="text-2xl">✓</span>
        {t("common:actions.yes")}
      </button>
      <button type="button" onClick={onNo} className={cn(CHOICE_CLASS, value === false ? ON : OFF)}>
        <span className="text-2xl">✕</span>
        {t("common:actions.no")}
      </button>
    </div>
  );
}
