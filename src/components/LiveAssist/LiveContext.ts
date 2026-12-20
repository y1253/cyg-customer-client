import { createContext, useContext } from 'react'
import type { FeatureType } from '@/api/featureRequests'
import type { LiveVoice } from '@/api/live'
import type { LiveMode } from '@/lib/live-capture'

export type Phase = 'idle' | 'starting' | 'live'
export type Mode = LiveMode
/** 2026-12-11: where a phone call beside the shared screen stands. */
export type PhoneState = 'ringing' | 'answered' | 'no-answer'

export type RecordingInput = {
  type: FeatureType
  summary?: string
  details?: string
  /** 2026-12-11: PHONE = we call them and the phone records their voice. */
  voice?: LiveVoice
}

export type LiveApi = {
  /** The dashboard's socket is connected (live assistance can start). */
  connected: boolean
  phase: Phase
  mode: Mode
  /** Opens the consent window ("Share this tab and start"). */
  open: () => void
  /**
   * 2026-12-09: shares this tab and records it with the customer's voice — no AI. Call it
   * straight from the click (the browser needs the gesture). Resolves to an error message,
   * or null once it records.
   */
  startRecording: (input: RecordingInput) => Promise<string | null>
}

export const LiveCtx = createContext<LiveApi>({
  connected: false,
  phase: 'idle',
  mode: 'agent',
  open: () => undefined,
  startRecording: () => Promise.resolve(null),
})

export const useLive = () => useContext(LiveCtx)
