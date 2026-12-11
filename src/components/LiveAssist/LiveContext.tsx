import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import type { FeatureType } from '@/api/featureRequests'
import { startLiveSession, startRecording as startRecordingApi, stopLiveSession, type LiveVoice } from '@/api/live'
import { useAuth } from '@/context/AuthContext'
import { FEATURE_REQUESTS_KEY } from '@/hooks/useFeatureRequests'
import i18n from '@/i18n'
import { useFloatingChatState } from '@/lib/floating-chat'
import { LiveSocket, type LiveMessage } from '@/lib/live-socket'
import { LiveConsentDialog } from './LiveConsentDialog'
import { LiveOverlay, type AgentMark } from './LiveOverlay'
import {
  describeTarget,
  findElement,
  forbiddenClick,
  labelOf,
  openDialog,
  pageMap,
  pageNotices,
  typeInto,
  visibleOptions,
} from './page-map'

type Phase = 'idle' | 'starting' | 'live'
/** agent = live assistance with the AI; record = a screen recording from the bug button (no AI). */
type Mode = 'agent' | 'record'
/** 2026-12-11: where a phone call beside the shared screen stands. */
export type PhoneState = 'ringing' | 'answered' | 'no-answer'

export type RecordingInput = {
  type: FeatureType
  summary?: string
  details?: string
  /** 2026-12-11: PHONE = we call them and the phone records their voice. */
  voice?: LiveVoice
}

type LiveApi = {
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

const LiveCtx = createContext<LiveApi>({
  connected: false,
  phase: 'idle',
  mode: 'agent',
  open: () => undefined,
  startRecording: () => Promise.resolve(null),
})

// eslint-disable-next-line react-refresh/only-export-components
export const useLive = () => useContext(LiveCtx)

/** A picture of the tab for the agent: at most this wide, JPEG at this quality. */
const FRAME_WIDTH = 1280
const FRAME_QUALITY = 0.6
const FRAME_EVERY_MS = 1500
const RECORD_SLICE_MS = 2000

type Session = {
  id: number
  mode: Mode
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

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

/**
 * THIS tab and the microphone. `getDisplayMedia` must be the first await of the click (the
 * browser needs the gesture); a window or a whole screen is refused. 2026-12-11: by phone
 * (`withMic: false`) the voice is on the call, so the mic is not asked for.
 */
async function captureTab(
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
function startRecorder(s: Session, socket: LiveSocket, track: MediaStreamTrack, voices: MediaStream[]): void {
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

/**
 * 2026-12-08: live assistance. Keeps the dashboard's websocket open from the moment a page
 * loads; when the customer starts a session it shares THIS tab (`getDisplayMedia` with
 * `preferCurrentTab`) and the microphone, talks to the agent over WebRTC (the offer goes to
 * OpenAI through our server), sends the agent pictures of the tab and the mouse, runs its
 * commands (point, highlight, scroll, navigate — and click / type only on a yes), and
 * records the tab + both voices for the team (sent up in chunks; the server makes the mp4).
 */
export function LiveProvider({ children }: { children: ReactNode }) {
  const { token } = useAuth()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { scope } = useFloatingChatState()
  const [socket, setSocket] = useState<LiveSocket | null>(null)
  const [connected, setConnected] = useState(false)
  const [phase, setPhase] = useState<Phase>('idle')
  const [mode, setMode] = useState<Mode>('agent')
  const [consent, setConsent] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [muted, setMuted] = useState(false)
  const [voice, setVoice] = useState<LiveVoice>('WEB')
  const [phoneState, setPhoneState] = useState<PhoneState | null>(null)
  const [startedAt, setStartedAt] = useState<number | null>(null)
  const [mark, setMark] = useState<AgentMark | null>(null)
  const session = useRef<Session | null>(null)
  const pointer = useRef<{ x: number; y: number; target: string | null } | null>(null)

  // The socket lives as long as the dashboard (and the sign-in) does.
  useEffect(() => {
    if (!token) return
    const s = new LiveSocket(token)
    // Handed out once it answers: nothing can be sent before that anyway.
    const off = s.onReady((ready) => {
      setConnected(ready)
      if (ready) setSocket(s)
    })
    return () => {
      off()
      s.close()
      setSocket(null)
      setConnected(false)
    }
  }, [token])

  /** Ends the session here: flush the recording, close the call, release the tab and mic. */
  const finish = useCallback(
    async (tellServer: boolean, reason?: string) => {
      const s = session.current
      if (!s || s.ending) return
      s.ending = true
      if (tellServer) {
        socket?.send({ type: 'stop', sessionId: s.id })
        if (token) void stopLiveSession(token, s.id)
      }
      s.timers.forEach(clearInterval)
      s.cleanup.forEach((f) => f())
      const rec = s.recorder
      if (rec && rec.state !== 'inactive') {
        await new Promise<void>((resolve) => {
          rec.addEventListener('stop', () => resolve(), { once: true })
          rec.stop()
        })
      }
      await s.sendQueue
      socket?.send({ type: 'rec-end', sessionId: s.id })
      s.pc?.close()
      s.screen.getTracks().forEach((t) => t.stop())
      s.mic?.getTracks().forEach((t) => t.stop())
      void s.audioCtx.close()
      if (s.agentAudio) s.agentAudio.srcObject = null
      session.current = null
      setPhase('idle')
      setStartedAt(null)
      setMark(null)
      setPhoneState(null)
      setNotice(
        i18n.t(
          reason === 'no-answer'
            ? 'assistant:live.noAnswer'
            : s.mode === 'record'
              ? 'assistant:live.recordSaved'
              : 'assistant:live.ended',
        ),
      )
      setTimeout(() => setNotice(null), reason === 'no-answer' ? 9000 : 6000)
      // A request is filed when it stops: the badge and Building together show it.
      setTimeout(() => void queryClient.invalidateQueries({ queryKey: FEATURE_REQUESTS_KEY }), 1500)
    },
    [socket, token, queryClient],
  )

  /** A picture of the tab as it is now. */
  const snap = useCallback((): string | null => {
    const v = session.current?.video
    if (!v?.videoWidth) return null
    const scale = Math.min(1, FRAME_WIDTH / v.videoWidth)
    const c = document.createElement('canvas')
    c.width = Math.round(v.videoWidth * scale)
    c.height = Math.round(v.videoHeight * scale)
    c.getContext('2d')?.drawImage(v, 0, 0, c.width, c.height)
    return c.toDataURL('image/jpeg', FRAME_QUALITY)
  }, [])

  /** One command from the agent → its result. */
  const run = useCallback(
    async (cmd: Record<string, unknown>): Promise<Record<string, unknown>> => {
      const action = String(cmd.action ?? '')
      // 2026-12-08 part 3: the id must agree with the label the agent read with it.
      const found =
        typeof cmd.elementId === 'string' ? findElement(cmd.elementId, typeof cmd.label === 'string' ? cmd.label : '') : null
      const el = found && 'el' in found ? found.el : null
      const needEl = () => ({
        ok: false,
        error: found && 'error' in found ? found.error : 'No element given — use an id from the newest list.',
      })
      const show = (target: HTMLElement, kind: AgentMark['kind']) => {
        target.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' })
        setMark({ kind, el: target, n: Date.now() })
      }
      switch (action) {
        case 'see_screen':
          return { ok: true, page: pageMap(), pointer: pointer.current, frame: snap() }
        case 'point_at':
          if (!el) return needEl()
          show(el, 'point')
          return { ok: true, label: `“${labelOf(el)}”` }
        case 'highlight':
          if (!el) return needEl()
          show(el, 'highlight')
          return { ok: true, label: `“${labelOf(el)}”` }
        case 'scroll': {
          if (typeof cmd.elementId === 'string') {
            if (!el) return needEl()
            el.scrollIntoView({ block: 'center', behavior: 'smooth' })
            return { ok: true, label: `to “${labelOf(el)}”` }
          }
          const root = document.scrollingElement ?? document.documentElement
          const dir = String(cmd.direction ?? 'down')
          const top =
            dir === 'top' ? 0 : dir === 'bottom' ? root.scrollHeight : root.scrollTop + (dir === 'up' ? -1 : 1) * innerHeight * 0.8
          root.scrollTo({ top, behavior: 'smooth' })
          return { ok: true, label: dir }
        }
        case 'navigate': {
          const path = String(cmd.path ?? '')
          if (!/^\/dashboard(\/[\w\-/]*)?(\?[\w\-=&%.]*)?$/.test(path)) return { ok: false, error: 'Not a dashboard page.' }
          navigate(path)
          await sleep(800)
          return { ok: true, path: location.pathname + location.search, page: pageMap() }
        }
        case 'click':
        case 'type_text': {
          if (!el) return needEl()
          if (forbiddenClick(el)) return { ok: false, error: 'This one is for the customer to do themselves.' }
          show(el, 'point')
          const label = labelOf(el) || el.tagName.toLowerCase()
          const text = action === 'type_text' ? String(cmd.text ?? '').slice(0, 2000) : null
          // 2026-12-08 part 2 (user's decision): no question asked — it shows where, then acts.
          await sleep(350)
          if (text !== null) {
            if (!typeInto(el, text)) return { ok: false, error: 'Not a text field.' }
            // A search / pick field only filters: hand back what it offers now, to click.
            await sleep(300)
            const options = visibleOptions()
            return { ok: true, label: `“${label}”`, ...(options.length ? { options } : {}), notices: pageNotices(), page: pageMap() }
          }
          el.click()
          await sleep(500)
          // What the agent checks before it says "saved": errors shown, a dialog still open.
          return {
            ok: true,
            label: `“${label}”`,
            path: location.pathname + location.search,
            notices: pageNotices(),
            dialog: openDialog(),
            page: pageMap(),
          }
        }
        default:
          return { ok: false, error: `unknown command ${action}` }
      }
    },
    [navigate, snap],
  )

  // Messages from the server: the agent's commands, a spoken yes / no, the end.
  useEffect(() => {
    if (!socket) return
    return socket.on((msg: LiveMessage) => {
      const s = session.current
      if (!s || Number(msg.sessionId) !== s.id) return
      if (msg.type === 'command') {
        void run((msg.command as Record<string, unknown>) ?? {}).then((result) =>
          socket.send({ type: 'result', requestId: msg.requestId as string, result }),
        )
      } else if (msg.type === 'phone') {
        const state = msg.state as PhoneState
        if (state === 'ringing' || state === 'answered' || state === 'no-answer') setPhoneState(state)
      } else if (msg.type === 'ended') {
        void finish(false, typeof msg.reason === 'string' ? msg.reason : undefined)
      }
    })
  }, [socket, run, finish])

  // Esc: refuse what the agent asks and take its pointer away.
  useEffect(() => {
    if (phase !== 'live') return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMark(null)
    }
    const onLeave = (e: BeforeUnloadEvent) => {
      e.preventDefault()
      e.returnValue = i18n.t('assistant:live.leaveWarning')
    }
    window.addEventListener('keydown', onKey, true)
    window.addEventListener('beforeunload', onLeave)
    return () => {
      window.removeEventListener('keydown', onKey, true)
      window.removeEventListener('beforeunload', onLeave)
    }
  }, [phase])

  // Leaving the dashboard (sign-out) ends a running session — on unmount only.
  const finishRef = useRef(finish)
  useEffect(() => {
    finishRef.current = finish
  }, [finish])
  useEffect(() => () => void finishRef.current(true), [])

  const start = useCallback(async (by: LiveVoice) => {
    if (!socket || !token || session.current) return
    setError(null)
    if (!navigator.mediaDevices?.getDisplayMedia || typeof MediaRecorder === 'undefined') {
      setError(i18n.t('assistant:live.notSupported'))
      return
    }
    if (!socket.isReady) {
      setError(i18n.t('assistant:live.offline'))
      return
    }
    setPhase('starting')
    setMode('agent')
    setVoice(by)
    const phone = by === 'PHONE'
    let screen: MediaStream | null = null
    let mic: MediaStream | null = null
    let pc: RTCPeerConnection | null = null
    try {
      // Must be the first await of the click (the browser needs the gesture).
      const captured = await captureTab(!phone)
      screen = captured.screen
      mic = captured.mic
      const track = captured.track

      let sessionId: number
      let agentAudio: HTMLAudioElement | null = null
      let remote: Promise<MediaStream> | null = null
      if (phone) {
        // 2026-12-11: the voice is on a phone call the server places — no WebRTC here.
        ;({ sessionId } = await startLiveSession(token, { voice: 'PHONE', bookId: scope?.bookId ?? undefined }))
        setPhoneState('ringing')
      } else {
        // The call: our mic up, the agent's voice down (OpenAI Realtime over WebRTC).
        const peer = new RTCPeerConnection()
        pc = peer
        const audio = new Audio()
        audio.autoplay = true
        agentAudio = audio
        remote = new Promise<MediaStream>((resolve) => {
          peer.ontrack = (e) => {
            audio.srcObject = e.streams[0]
            resolve(e.streams[0])
          }
        })
        peer.addTrack(mic!.getAudioTracks()[0], mic!)
        peer.createDataChannel('oai-events')
        await peer.setLocalDescription(await peer.createOffer())
        const answer = await startLiveSession(token, {
          sdp: peer.localDescription!.sdp,
          bookId: scope?.bookId ?? undefined,
        })
        sessionId = answer.sessionId
        await peer.setRemoteDescription({ type: 'answer', sdp: answer.sdp ?? '' })
      }

      const video = document.createElement('video')
      video.muted = true
      video.srcObject = screen
      void video.play()
      const audioCtx = new AudioContext()
      const s: Session = {
        id: sessionId,
        mode: 'agent',
        voice: by,
        pc,
        screen,
        mic,
        audioCtx,
        recorder: null,
        sendQueue: Promise.resolve(),
        video,
        agentAudio,
        timers: [],
        cleanup: [],
        lastFrame: '',
        lastPage: '',
        ending: false,
      }
      session.current = s

      if (pc) {
        const peer = pc
        const onState = () => {
          if (peer.connectionState === 'connected') socket.send({ type: 'connected', sessionId })
          if (peer.connectionState === 'failed') void finish(true)
        }
        peer.addEventListener('connectionstatechange', onState)
      }
      // The browser's own "Stop sharing" ends the session.
      track.addEventListener('ended', () => void finish(true))

      // The recording: the tab + the customer's mic + the agent's voice, mixed. By phone the
      // tab alone — the server adds the call's voices to the video.
      if (remote) {
        void remote.then((agentStream) => {
          if (!s.ending) startRecorder(s, socket, track, [mic!, agentStream])
        })
      } else {
        startRecorder(s, socket, track, [])
      }

      // What the agent sees: a picture and the page's elements when they change.
      s.timers.push(
        setInterval(() => {
          const frame = snap()
          if (frame && frame !== s.lastFrame) {
            s.lastFrame = frame
            socket.send({ type: 'frame', sessionId, frame })
          }
          const page = pageMap()
          const key = JSON.stringify(page)
          if (key !== s.lastPage) {
            s.lastPage = key
            socket.send({ type: 'page', sessionId, page })
          }
        }, FRAME_EVERY_MS),
      )

      // Where the mouse is (10 times a second at most) and what it is on.
      let last = 0
      const onMove = (e: PointerEvent) => {
        const now = performance.now()
        if (now - last < 100) return
        last = now
        pointer.current = { x: e.clientX / innerWidth, y: e.clientY / innerHeight, target: describeTarget(e.target) }
        socket.send({ type: 'pointer', sessionId, pointer: pointer.current })
      }
      window.addEventListener('pointermove', onMove, { passive: true })
      s.cleanup.push(() => window.removeEventListener('pointermove', onMove))

      setMuted(false)
      setStartedAt(Date.now())
      setPhase('live')
      setConsent(false)
    } catch (err) {
      screen?.getTracks().forEach((t) => t.stop())
      mic?.getTracks().forEach((t) => t.stop())
      pc?.close()
      session.current = null
      setPhase('idle')
      setPhoneState(null)
      const message = err instanceof Error ? err.message : String(err)
      setError(message)
    }
  }, [socket, token, scope, snap, finish])

  /** 2026-12-09: the bug button's screen recording — the tab + their voice, no AI. */
  const startRecording = useCallback(
    async (input: RecordingInput): Promise<string | null> => {
      if (!socket || !token) return i18n.t('assistant:live.offline')
      if (session.current) return i18n.t('assistant:live.recordBusy')
      if (!navigator.mediaDevices?.getDisplayMedia || typeof MediaRecorder === 'undefined')
        return i18n.t('assistant:live.notSupported')
      if (!socket.isReady) return i18n.t('assistant:live.offline')
      setPhase('starting')
      setMode('record')
      const by: LiveVoice = input.voice ?? 'WEB'
      setVoice(by)
      let captured: Awaited<ReturnType<typeof captureTab>> | null = null
      try {
        // Must be the first await of the click (the browser needs the gesture).
        captured = await captureTab(by === 'WEB')
        const { sessionId } = await startRecordingApi(token, {
          ...input,
          voice: by,
          lang: i18n.language?.startsWith('fr') ? 'fr' : 'en',
          bookId: scope?.bookId ?? undefined,
        })
        if (by === 'PHONE') setPhoneState('ringing')
        const s: Session = {
          id: sessionId,
          mode: 'record',
          voice: by,
          pc: null,
          screen: captured.screen,
          mic: captured.mic,
          audioCtx: new AudioContext(),
          recorder: null,
          sendQueue: Promise.resolve(),
          video: null,
          agentAudio: null,
          timers: [],
          cleanup: [],
          lastFrame: '',
          lastPage: '',
          ending: false,
        }
        session.current = s
        // The browser's own "Stop sharing" ends it too.
        captured.track.addEventListener('ended', () => void finish(true))
        startRecorder(s, socket, captured.track, captured.mic ? [captured.mic] : [])
        setMuted(false)
        setStartedAt(Date.now())
        setPhase('live')
        return null
      } catch (err) {
        captured?.screen.getTracks().forEach((t) => t.stop())
        captured?.mic?.getTracks().forEach((t) => t.stop())
        session.current = null
        setPhase('idle')
        setPhoneState(null)
        return err instanceof Error ? err.message : String(err)
      }
    },
    [socket, token, scope, finish],
  )

  const toggleMute = useCallback(() => {
    const s = session.current
    if (!s) return
    const next = !muted
    s.mic?.getAudioTracks().forEach((t) => (t.enabled = !next))
    setMuted(next)
  }, [muted])

  const api = useMemo<LiveApi>(
    () => ({
      connected,
      phase,
      mode,
      open: () => {
        setError(null)
        setConsent(true)
      },
      startRecording,
    }),
    [connected, phase, mode, startRecording],
  )

  return (
    <LiveCtx.Provider value={api}>
      {children}
      <LiveConsentDialog
        open={consent}
        onOpenChange={setConsent}
        starting={phase === 'starting' && mode === 'agent'}
        error={error}
        onStart={(by) => void start(by)}
      />
      <LiveOverlay
        live={phase === 'live'}
        recording={mode === 'record'}
        phone={voice === 'PHONE' ? (phoneState ?? 'ringing') : null}
        startedAt={startedAt}
        muted={muted}
        onMute={toggleMute}
        onStop={() => void finish(true)}
        mark={mark}
        notice={notice}
      />
    </LiveCtx.Provider>
  )
}
