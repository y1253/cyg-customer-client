import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { dayOrdinal } from "@/lib/cycle";
import type { FormData, CashFlowAccount, CreditCardAccount } from '../types';
import { CyclePicker } from "./CyclePicker";
import { cycleFrom, cyclePatch, type CycleKeys } from "./cycle-fields";
import { SELECT_CLASS, TEXTAREA_CLASS } from "./field-classes";
import { YesNoChoice } from "./YesNoChoice";

interface Props {
  data: FormData;
  onChange: (patch: Partial<FormData>) => void;
}

const RECEIPT_TRACKING_CYCLE: CycleKeys = {
  startDateKey: "receiptTrackingStartDate",
  cycleTypeKey: "receiptTrackingCycleType",
  cycleKey: "receiptTrackingCycle",
  cycleDayKey: "receiptTrackingCycleDay",
  cycleNthKey: "receiptTrackingCycleNth",
};

export function Step11Secretarial({ data, onChange }: Props) {
  const { t } = useTranslation(["register", "common"]);
  const checkingSavingsAccounts = data.reconciliationAccounts.filter(
    (a) => a.type === 'Checking' || a.type === 'Savings',
  );
  const ccAccounts = data.reconciliationAccounts.filter(
    (a) => a.type === 'Credit Card' || a.type === 'Line of Credit',
  );

  function initCashFlowAccounts() {
    return checkingSavingsAccounts.map((a) => ({
      accountName: a.name,
      enabled: true,
      note: '',
      startDate: a.startDate,
      cycleType: 'DAYS',
      cycle: 30,
      cycleDay: null,
      cycleNth: null,
    }));
  }

  function initCreditCardAccounts() {
    return ccAccounts.map((a) => ({
      accountName: a.name,
      enabled: true,
      note: '',
      statementDay: null,
      limitEnabled: false,
      limitNote: '',
      limitAmount: '',
      limitCycleDays: 1,
    }));
  }

  function updateCashFlowAccount(index: number, updated: CashFlowAccount) {
    const next = [...data.cashFlowAccounts];
    next[index] = updated;
    onChange({ cashFlowAccounts: next });
  }

  function updateCreditCardAccount(index: number, updated: CreditCardAccount) {
    const next = [...data.creditCardAccounts];
    next[index] = updated;
    onChange({ creditCardAccounts: next });
  }

  return (
    <div className="flex flex-col gap-8">

      {/* Cash Flow Management */}
      <div className="flex flex-col gap-3">
        <div>
          <p className="text-sm font-medium text-foreground">{t("secretarial.cashFlowTitle")}</p>
          <p className="text-xs text-muted-foreground mt-1">
            {t("secretarial.cashFlowHint")}
          </p>
        </div>
        <YesNoChoice
          value={data.cashFlowEnabled}
          onYes={() => onChange({ cashFlowEnabled: true, cashFlowAccounts: initCashFlowAccounts() })}
          onNo={() => onChange({ cashFlowEnabled: false, cashFlowAccounts: [] })}
        />

        {data.cashFlowEnabled === true && (
          <div className="flex flex-col gap-4 mt-1">
            {data.cashFlowAccounts.length === 0 ? (
              <p className="text-sm text-muted-foreground pl-1">{t("secretarial.noCashAccounts")}</p>
            ) : (
              data.cashFlowAccounts.map((account, i) => (
                <div
                  key={i}
                  className={cn(
                    "rounded-lg border p-4 flex flex-col gap-3 transition-opacity",
                    account.enabled ? "border-border" : "border-muted-foreground/20 opacity-50",
                  )}
                >
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => updateCashFlowAccount(i, { ...account, enabled: !account.enabled })}
                      className={cn(
                        "w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 transition-colors",
                        account.enabled
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-background",
                      )}
                    >
                      {account.enabled && <span className="text-[10px] font-bold">✓</span>}
                    </button>
                    <span className="text-sm font-medium">{account.accountName}</span>
                  </div>
                  {account.enabled && (
                    <>
                      <div className="flex flex-col gap-1.5">
                        <Label>{t("schedule.note")} <span className="text-muted-foreground font-normal">{t("schedule.optionalParen")}</span></Label>
                        <textarea
                          value={account.note}
                          onChange={(e) => updateCashFlowAccount(i, { ...account, note: e.target.value })}
                          placeholder={t("schedule.notePlaceholder")}
                          className={TEXTAREA_CLASS}
                        />
                      </div>
                      <CyclePicker
                        plainLabels
                        idPrefix={`cf-acc-${i}`}
                        value={account}
                        onChange={(patch) => updateCashFlowAccount(i, { ...account, ...patch })}
                      />
                    </>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Credit Card Management */}
      <div className="flex flex-col gap-3">
        <div>
          <p className="text-sm font-medium text-foreground">{t("secretarial.creditCardTitle")}</p>
          <p className="text-xs text-muted-foreground mt-1">
            {t("secretarial.creditCardHint")}
          </p>
        </div>
        <YesNoChoice
          value={data.creditCardEnabled}
          onYes={() => onChange({ creditCardEnabled: true, creditCardAccounts: initCreditCardAccounts() })}
          onNo={() => onChange({ creditCardEnabled: false, creditCardAccounts: [] })}
        />

        {data.creditCardEnabled === true && (
          <div className="flex flex-col gap-4 mt-1">
            {data.creditCardAccounts.length === 0 ? (
              <p className="text-sm text-muted-foreground pl-1">{t("secretarial.noCardAccounts")}</p>
            ) : (
              data.creditCardAccounts.map((account, i) => {
                const checkDueDay = account.statementDay != null
                  ? Math.min(account.statementDay + 5, 31)
                  : null;
                return (
                  <div
                    key={i}
                    className={cn(
                      "rounded-lg border p-4 flex flex-col gap-3 transition-opacity",
                      account.enabled ? "border-border" : "border-muted-foreground/20 opacity-50",
                    )}
                  >
                    {/* Header row */}
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => updateCreditCardAccount(i, { ...account, enabled: !account.enabled })}
                        className={cn(
                          "w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 transition-colors",
                          account.enabled
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border bg-background",
                        )}
                      >
                        {account.enabled && <span className="text-[10px] font-bold">✓</span>}
                      </button>
                      <span className="text-sm font-medium">{account.accountName}</span>
                    </div>

                    {account.enabled && (
                      <>
                        {/* Note */}
                        <div className="flex flex-col gap-1.5">
                          <Label>{t("schedule.note")} <span className="text-muted-foreground font-normal">{t("schedule.optionalParen")}</span></Label>
                          <textarea
                            value={account.note}
                            onChange={(e) => updateCreditCardAccount(i, { ...account, note: e.target.value })}
                            placeholder={t("schedule.notePlaceholder")}
                            className={TEXTAREA_CLASS}
                          />
                        </div>

                        {/* Statement date */}
                        <div className="flex flex-col gap-1.5">
                          <Label>{t("secretarial.statementDay")}</Label>
                          <Input
                            type="number"
                            min={1}
                            max={31}
                            value={account.statementDay ?? ''}
                            onChange={(e) => {
                              const v = Number(e.target.value);
                              updateCreditCardAccount(i, { ...account, statementDay: v > 0 ? Math.min(v, 31) : null });
                            }}
                            placeholder={t("secretarial.statementDayPlaceholder")}
                          />
                          {checkDueDay != null && (
                            <p className="text-xs text-muted-foreground">
                              {t("secretarial.scheduledCheck", { nth: dayOrdinal(checkDueDay), day: checkDueDay })}
                            </p>
                          )}
                        </div>

                        {/* Credit limit sub-section */}
                        <div className="flex flex-col gap-3 border-t pt-3 mt-1">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => updateCreditCardAccount(i, { ...account, limitEnabled: !account.limitEnabled })}
                              className={cn(
                                "w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 transition-colors",
                                account.limitEnabled
                                  ? "border-primary bg-primary text-primary-foreground"
                                  : "border-border bg-background",
                              )}
                            >
                              {account.limitEnabled && <span className="text-[10px] font-bold">✓</span>}
                            </button>
                            <span className="text-sm text-foreground">{t("secretarial.limitQuestion")}</span>
                          </div>

                          {account.limitEnabled && (
                            <div className="flex flex-col gap-3 pl-7">
                              <div className="flex flex-col gap-1.5">
                                <Label>{t("secretarial.amount")}</Label>
                                <Input
                                  type="text"
                                  value={account.limitAmount}
                                  onChange={(e) => updateCreditCardAccount(i, { ...account, limitAmount: e.target.value })}
                                  placeholder={t("secretarial.amountPlaceholder")}
                                />
                              </div>
                              <div className="flex flex-col gap-1.5">
                                <Label>{t("schedule.note")} <span className="text-muted-foreground font-normal">{t("schedule.optionalParen")}</span></Label>
                                <textarea
                                  value={account.limitNote}
                                  onChange={(e) => updateCreditCardAccount(i, { ...account, limitNote: e.target.value })}
                                  placeholder={t("schedule.notePlaceholder")}
                                  className={TEXTAREA_CLASS}
                                />
                              </div>
                              <div className="flex flex-col gap-1.5">
                                <Label>{t("secretarial.checkFrequency")}</Label>
                                <select
                                  value={account.limitCycleDays}
                                  onChange={(e) => updateCreditCardAccount(i, { ...account, limitCycleDays: Number(e.target.value) })}
                                  className={SELECT_CLASS}
                                >
                                  <option value={1}>{t("secretarial.everyDay")}</option>
                                  <option value={2}>{t("secretarial.everyNthDay", { nth: dayOrdinal(2), n: 2 })}</option>
                                  <option value={3}>{t("secretarial.everyNthDay", { nth: dayOrdinal(3), n: 3 })}</option>
                                  <option value={4}>{t("secretarial.everyNthDay", { nth: dayOrdinal(4), n: 4 })}</option>
                                </select>
                              </div>
                            </div>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>

      {/* Receipt Tracking */}
      <div className="flex flex-col gap-3">
        <div>
          <p className="text-sm font-medium text-foreground">{t("secretarial.receiptTitle")}</p>
          <p className="text-xs text-muted-foreground mt-1">
            {t("secretarial.receiptHint")}
          </p>
        </div>
        <YesNoChoice
          value={data.receiptTrackingEnabled}
          onYes={() => onChange({ receiptTrackingEnabled: true })}
          onNo={() => onChange({ receiptTrackingEnabled: false })}
        />
        {data.receiptTrackingEnabled === true && (
          <div className="flex flex-col gap-3 pl-1">
            <CyclePicker
              className="pl-1"
              idPrefix="rt"
              value={cycleFrom(data, RECEIPT_TRACKING_CYCLE)}
              onChange={(patch) => onChange(cyclePatch(RECEIPT_TRACKING_CYCLE, patch))}
            />
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="rt-note">{t("schedule.note")} <span className="text-muted-foreground font-normal">{t("schedule.optionalParen")}</span></Label>
              <textarea
                id="rt-note"
                value={data.receiptTrackingNote}
                onChange={(e) => onChange({ receiptTrackingNote: e.target.value })}
                placeholder={t("schedule.notePlaceholder")}
                className={TEXTAREA_CLASS}
              />
            </div>
          </div>
        )}
      </div>

    </div>
  );
}
