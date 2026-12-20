import type { LiveVoice } from '@/api/live'
import i18n from '@/i18n'
import type { LiveSocket } from '@/lib/live-socket'

/**
 * The browser side of a live-assistance session or a screen recording: what a session holds,
 * capturing THIS tab (+ the mic) and recording it up the socket. Used by `LiveProvider`.
 */

/** agent = live assistance with the AI; record = a screen recording from the bug button (no AI). */
export type LiveMode = 'agent' | 'record'

const RECORD_SLICE_MS = 2000

export type Session = {
  id: number
  mode: LiveMode
  /** 2026-12-11: PHONE = the voice is on a phone call (no mic, no WebRTC here). */
  voice: LiveVoice
  /** The call to the agent (none while only recording, or by phone). */
  pc: RTCPeerConnection | null
  screen: MediaStream
  mic: MediaStream | null
  audioCtx: AudioContext
  recorder: MediaRecorder | null
  /** Recording chunks go up in order. */
  sendQueue: Promise<void>
  video: HTMLVideoElement | null
  agentAudio: HTMLAudioElement | null
  timers: ReturnType<typeof setInterval>[]
  cleanup: (() => void)[]
  lastFrame: string
  lastPage: string
  ending: boolean
}

function pickMime(): string | undefined {
  const types = ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4']
  return types.find((t) => MediaRecorder.isTypeSupported(t))
}

export const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

/**
 * THIS tab and the microphone. `getDisplayMedia` must be the first await of the click (the
 * browser needs the gesture); a window or a whole screen is refused. 2026-12-11: by phone
 * (`withMic: false`) the voice is on the call, so the mic is not asked for.
 */
export async function captureTab(
  withMic = true,
): Promise<{ screen: MediaStream; track: MediaStreamTrack; mic: MediaStream | null }> {
  let screen: MediaStream
  try {
    screen = await navigator.mediaDevices.getDisplayMedia({
      video: { frameRate: 15, cursor: 'always' } as MediaTrackConstraints,
      audio: false,
      preferCurrentTab: true,
      selfBrowserSurface: 'include',
      surfaceSwitching: 'exclude',
      monitorTypeSurfaces: 'exclude',
    } as DisplayMediaStreamOptions)
  } catch {
    throw new Error(i18n.t('assistant:live.shareDenied'))
  }
  const track = screen.getVideoTracks()[0]
  const surface = (track.getSettings() as { displaySurface?: string }).displaySurface
  if (surface && surface !== 'browser') {
    screen.getTracks().forEach((t) => t.stop())
    throw new Error(i18n.t('assistant:live.notThisTab'))
  }
  if (!withMic) return { screen, track, mic: null }
  try {
    const mic = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
    })
    return { screen, track, mic }
  } catch {
    screen.getTracks().forEach((t) => t.stop())
    throw new Error(i18n.t('assistant:live.micDenied'))
  }
}

/** Records the tab with the given voices, mixed, and sends it up in order over the socket. */
export function startRecorder(s: Session, socket: LiveSocket, track: MediaStreamTrack, voices: MediaStream[]): void {
  const mix = s.audioCtx.createMediaStreamDestination()
  for (const v of voices) s.audioCtx.createMediaStreamSource(v).connect(mix)
  const mimeType = pickMime()
  const rec = new MediaRecorder(new MediaStream([track, ...mix.stream.getAudioTracks()]), {
    mimeType,
    videoBitsPerSecond: 1_200_000,
  })
  rec.ondataavailable = (e) => {
    if (!e.data.size) return
    s.sendQueue = s.sendQueue.then(async () => {
      socket.sendBinary(await e.data.arrayBuffer())
    })
  }
  socket.send({ type: 'rec-start', sessionId: s.id, mime: mimeType ?? '' })
  rec.start(RECORD_SLICE_MS)
  s.recorder = rec
}
