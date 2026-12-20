import type { BookAuth } from './bookkeeping/book'
import { bookParams, http } from './client'

/** step11b: the two scheduled messages a book sends its customer. */
export type ScheduleType = 'ACCOUNT_STATUS' | 'FINANCIAL_REPORT'
export type Frequency = 'WEEKLY' | 'MONTHLY'

export type ScheduleRun = {
  at: string
  /** EMAIL | SMS | NONE (nothing to send / nowhere to send). */
  channel: string
  ok: boolean
  error: string | null
  /** Sent with "Send now". */
  manual: boolean
  text: string | null
}

export type Schedule = {
  type: ScheduleType
  enabled: boolean
  frequency: Frequency
  /** 0 = Sunday … 6 = Saturday. */
  weekday: number | null
  /** 1–28, or 0 = the last day of the month. */
  monthDay: number | null
  /** "HH:mm". */
  time: string
  timezone: string
  /** "Every Monday at 2:00 PM". */
  description: string
  nextRunAt: string | null
  lastRunAt: string | null
  delivery: { channel: 'EMAIL' | 'SMS' | 'CALL' | null; to: string | null; preferred: string | null }
  runs: ScheduleRun[]
}

export type ScheduleChange = Partial<
  Pick<Schedule, 'enabled' | 'frequency' | 'weekday' | 'monthDay' | 'time' | 'timezone'>
>

export const SCHEDULES_KEY = ['schedules'] as const

export async function fetchSchedules(auth: BookAuth): Promise<Schedule[]> {
  return http({ url: '/api/bookkeeping/schedules', params: bookParams(auth), token: auth.token })
}

export async function updateSchedule(auth: BookAuth, type: ScheduleType, change: ScheduleChange): Promise<Schedule> {
  return http({
    method: 'PUT',
    data: change,
    url: `/api/bookkeeping/schedules/${type}`,
    params: bookParams(auth),
    token: auth.token,
  })
}

export async function sendScheduleNow(auth: BookAuth, type: ScheduleType): Promise<Schedule> {
  return http({
    method: 'POST',
    url: `/api/bookkeeping/schedules/${type}/send-now`,
    params: bookParams(auth),
    token: auth.token,
  })
}

// ---- step12: the schedules the customer asked the AI assistant for ---------------------

/** ONCE (step12b) = one time, on `runDate` ("call me tomorrow at 3pm"). */
export type AiFrequency = 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'ONCE'
/** How it is sent; null = the customer's preferred contact. CALL = the AI phones them. */
export type AiScheduleChannel = 'EMAIL' | 'SMS' | 'CALL'

export type AiSchedule = {
  id: number
  title: string
  /** What the assistant looks up and sends each time. */
  task: string
  frequency: AiFrequency
  weekday: number | null
  monthDay: number | null
  time: string
  timezone: string
  /** ONCE: "YYYY-MM-DD". */
  runDate: string | null
  /** "Every day at 6:00 AM". */
  description: string
  channel: AiScheduleChannel | null
  active: boolean
  createdBy: 'AI' | 'CUSTOMER'
  nextRunAt: string | null
  lastRunAt: string | null
  createdAt: string
  /** How it would go out right now. */
  delivery: { channel: AiScheduleChannel | null; to: string | null }
  runs: ScheduleRun[]
}

export type AiScheduleChange = Partial<
  Pick<AiSchedule, 'title' | 'task' | 'active' | 'frequency' | 'weekday' | 'monthDay' | 'time' | 'timezone' | 'channel'>
> & { date?: string | null }

export const AI_SCHEDULES_KEY = ['ai-schedules'] as const

export async function fetchAiSchedules(auth: BookAuth): Promise<AiSchedule[]> {
  return http({ url: '/api/bookkeeping/schedules/custom', params: bookParams(auth), token: auth.token })
}

export async function updateAiSchedule(auth: BookAuth, id: number, change: AiScheduleChange): Promise<AiSchedule> {
  return http({
    method: 'PUT',
    data: change,
    url: `/api/bookkeeping/schedules/custom/${id}`,
    params: bookParams(auth),
    token: auth.token,
  })
}

export async function deleteAiSchedule(auth: BookAuth, id: number): Promise<void> {
  await http({
    method: 'DELETE',
    url: `/api/bookkeeping/schedules/custom/${id}`,
    params: bookParams(auth),
    token: auth.token,
  })
}

export async function sendAiScheduleNow(auth: BookAuth, id: number): Promise<AiSchedule> {
  return http({
    method: 'POST',
    url: `/api/bookkeeping/schedules/custom/${id}/send-now`,
    params: bookParams(auth),
    token: auth.token,
  })
}
