import type { FormData } from "../types";

/** One recurring schedule as `CyclePicker` edits it. */
export interface CycleValue {
  startDate: string;
  cycleType: string;
  cycle: number;
  cycleDay: number | null;
  cycleNth: number | null;
}

/** Which `FormData` fields hold one schedule (the wizard keeps each schedule in flat fields). */
export interface CycleKeys {
  startDateKey: keyof FormData;
  cycleTypeKey: keyof FormData;
  cycleKey: keyof FormData;
  cycleDayKey: keyof FormData;
  cycleNthKey: keyof FormData;
}

/** The schedule read out of the form's flat fields. */
export function cycleFrom(data: FormData, keys: CycleKeys): CycleValue {
  return {
    startDate: data[keys.startDateKey] as string,
    cycleType: data[keys.cycleTypeKey] as string,
    cycle: data[keys.cycleKey] as number,
    cycleDay: data[keys.cycleDayKey] as number | null,
    cycleNth: data[keys.cycleNthKey] as number | null,
  };
}

/** A `CyclePicker` change written back to the form's flat fields. */
export function cyclePatch(keys: CycleKeys, patch: Partial<CycleValue>): Partial<FormData> {
  const out: Record<string, unknown> = {};
  if ("startDate" in patch) out[keys.startDateKey] = patch.startDate;
  if ("cycleType" in patch) out[keys.cycleTypeKey] = patch.cycleType;
  if ("cycle" in patch) out[keys.cycleKey] = patch.cycle;
  if ("cycleDay" in patch) out[keys.cycleDayKey] = patch.cycleDay;
  if ("cycleNth" in patch) out[keys.cycleNthKey] = patch.cycleNth;
  return out as Partial<FormData>;
}
