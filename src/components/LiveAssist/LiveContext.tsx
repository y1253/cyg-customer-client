import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { startLiveSession, stopLiveSession } from '@/api/live'
import { useAuth } from '@/context/AuthContext'
import { LIVE_SESSIONS_KEY } from '@/hooks/useLiveSessions'
import i18n from '@/i18n'
import { useFloatingChatState } from '@/lib/floating-chat'
import { LiveSocket, type LiveMessage } from '@/lib/live-socket'
import { LiveConsentDialog } from './LiveConsentDialog'
import { LiveOverlay, type AgentMark, type PendingConfirm } from './LiveOverlay'
import { describeTarget, elementById, forbiddenClick, labelOf, pageMap, typeInto } from './page-map'

type Phase = 'idle' | 'starting' | 'live'

type LiveApi = {
  /** The dashboard's socket is connected (live assistance can start). */
  connected: boolean
  phase: Phase
  /** Opens the consent window ("Share this tab and start"). */
  open: () => void
}

const LiveCtx = createContext<LiveApi>({ connected: false, phase: 'idle', open: () => undefined })

// eslint-disable-next-line react-refresh/only-export-components
export const useLive = () => useContext(LiveCtx)

/** A picture of the tab for the agent: at most this wide, JPEG at this quality. */
const FRAME_WIDTH = 1280
const FRAME_QUALITY = 0.6
const FRAME_EVERY_MS = 1500
const RECORD_SLICE_MS = 2000

type Session = {
  id: number
  pc: RTCPeerConnection
  screen: MediaStream
  mic: MediaStream
  audioCtx: AudioContext
  recorder: MediaRecorder | null
  /** Recording chunks go up in order. */
  sendQueue: Promise<void>
  video: HTMLVideoElement
  agentAudio: HTMLAudioElement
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
  const [consent, setConsent] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [muted, setMuted] = useState(false)
  const [startedAt, setStartedAt] = useState<number | null>(null)
  const [mark, setMark] = useState<AgentMark | null>(null)
  const [confirm, setConfirm] = useState<PendingConfirm | null>(null)
  const session = useRef<Session | null>(null)
  const pointer = useRef<{ x: number; y: number; target: string | null } | null>(null)
  const confirmAnswer = useRef<((yes: boolean) => void) | null>(null)

  // The socket lives as long as the dashboard (and the sign-in) does.
  useEffect(() => {
    if (!token) return
    const s = new LiveSocket(token)
    setSocket(s)
    const off = s.onReady(setConnected)
    return () => {
      off()
      s.close()
      setSocket(null)
      setConnected(false)
    }
  }, [token])

  /** Ends the session here: flush the recording, close the call, release the tab and mic. */
  const finish = useCallback(
    async (tellServer: boolean) => {
      const s = session.current
      if (!s || s.ending) return
      s.ending = true
      if (tellServer) {
        socket?.send({ type: 'stop', sessionId: s.id })
        if (token) void stopLiveSession(token, s.id)
      }
      confirmAnswer.current?.(false)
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
      s.pc.close()
      s.screen.getTracks().forEach((t) => t.stop())
      s.mic.getTracks().forEach((t) => t.stop())
      void s.audioCtx.close()
      s.agentAudio.srcObject = null
      session.current = null
      setPhase('idle')
      setStartedAt(null)
      setMark(null)
      setConfirm(null)
      setNotice(i18n.t('assistant:live.ended'))
      setTimeout(() => setNotice(null), 6000)
      void queryClient.invalidateQueries({ queryKey: LIVE_SESSIONS_KEY })
    },
    [socket, token, queryClient],
  )

  /** A picture of the tab as it is now. */
  const snap = useCallback((): string | null => {
    const v = session.current?.video
    if (!v || !v.videoWidth) return null
    const scale = Math.min(1, FRAME_WIDTH / v.videoWidth)
    const c = document.createElement('canvas')
    c.width = Math.round(v.videoWidth * scale)
    c.height = Math.round(v.videoHeight * scale)
    c.getContext('2d')?.drawImage(v, 0, 0, c.width, c.height)
    return c.toDataURL('image/jpeg', FRAME_QUALITY)
  }, [])

  /** Asks the customer on screen (or by voice, through the server) before a click / typing. */
  const ask = useCallback((c: PendingConfirm) => {
    setConfirm(c)
    return new Promise<boolean>((resolve) => {
      confirmAnswer.current = (yes) => {
        confirmAnswer.current = null
        setConfirm(null)
        resolve(yes)
      }
    })
  }, [])

  /** One command from the agent → its result. */
  const run = useCallback(
    async (cmd: Record<string, unknown>): Promise<Record<string, unknown>> => {
      const action = String(cmd.action ?? '')
      const el = typeof cmd.elementId === 'string' ? elementById(cmd.elementId) : null
      const needEl = () => ({ ok: false, error: 'That element is not on the page any more — call see_screen again.' })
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
          if (el) {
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
          return { ok: true, path: location.pathname + location.search }
        }
        case 'click':
        case 'type_text': {
          if (!el) return needEl()
          if (forbiddenClick(el)) return { ok: false, error: 'This one is for the customer to do themselves.' }
          show(el, 'point')
          const label = labelOf(el) || el.tagName.toLowerCase()
          const text = action === 'type_text' ? String(cmd.text ?? '').slice(0, 2000) : null
          const yes = await ask({ label, text, why: String(cmd.why ?? '') })
          if (!yes) return { ok: false, error: 'The customer said no.' }
          if (text !== null) {
            return typeInto(el, text) ? { ok: true, label: `“${label}”` } : { ok: false, error: 'Not a text field.' }
          }
          el.click()
          await sleep(500)
          return { ok: true, label: `“${label}”`, path: location.pathname + location.search }
        }
        default:
          return { ok: false, error: `unknown command ${action}` }
      }
    },
    [ask, navigate, snap],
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
      } else if (msg.type === 'confirm') {
        confirmAnswer.current?.(msg.yes === true)
      } else if (msg.type === 'ended') {
        void finish(false)
      }
    })
  }, [socket, run, finish])

  // Esc: refuse what the agent asks and take its pointer away.
  useEffect(() => {
    if (phase !== 'live') return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        confirmAnswer.current?.(false)
        setMark(null)
      } else if (e.key === 'Enter' && confirmAnswer.current) {
        e.preventDefault()
        confirmAnswer.current(true)
      }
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

  const start = useCallback(async () => {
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
    let screen: MediaStream | null = null
    let mic: MediaStream | null = null
    let pc: RTCPeerConnection | null = null
    try {
      // Must be the first await of the click (the browser needs the gesture).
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
      if (surface && surface !== 'browser') throw new Error(i18n.t('assistant:live.notThisTab'))
      try {
        mic = await navigator.mediaDevices.getUserMedia({
          audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
        })
      } catch {
        throw new Error(i18n.t('assistant:live.micDenied'))
      }

      // The call: our mic up, the agent's voice down (OpenAI Realtime over WebRTC).
      pc = new RTCPeerConnection()
      const agentAudio = new Audio()
      agentAudio.autoplay = true
      const remote = new Promise<MediaStream>((resolve) => {
        pc!.ontrack = (e) => {
          agentAudio.srcObject = e.streams[0]
          resolve(e.streams[0])
        }
      })
      pc.addTrack(mic.getAudioTracks()[0], mic)
      pc.createDataChannel('oai-events')
      await pc.setLocalDescription(await pc.createOffer())
      const { sessionId, sdp } = await startLiveSession(token, {
        sdp: pc.localDescription!.sdp,
        bookId: scope?.bookId ?? undefined,
      })
      await pc.setRemoteDescription({ type: 'answer', sdp })

      const video = document.createElement('video')
      video.muted = true
      video.srcObject = screen
      void video.play()
      const audioCtx = new AudioContext()
      const s: Session = {
        id: sessionId,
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

      const onState = () => {
        if (pc!.connectionState === 'connected') socket.send({ type: 'connected', sessionId })
        if (pc!.connectionState === 'failed') void finish(true)
      }
      pc.addEventListener('connectionstatechange', onState)
      // The browser's own "Stop sharing" ends the session.
      track.addEventListener('ended', () => void finish(true))

      // The recording: the tab + the customer's mic + the agent's voice, mixed.
      void remote.then((agentStream) => {
        if (s.ending) return
        const mix = audioCtx.createMediaStreamDestination()
        audioCtx.createMediaStreamSource(mic!).connect(mix)
        audioCtx.createMediaStreamSource(agentStream).connect(mix)
        const mimeType = pickMime()
        const rec = new MediaRecorder(
          new MediaStream([track, ...mix.stream.getAudioTracks()]),
          { mimeType, videoBitsPerSecond: 1_200_000 },
        )
        rec.ondataavailable = (e) => {
          if (!e.data.size) return
          s.sendQueue = s.sendQueue.then(async () => {
            socket.sendBinary(await e.data.arrayBuffer())
          })
        }
        socket.send({ type: 'rec-start', sessionId, mime: mimeType ?? '' })
        rec.start(RECORD_SLICE_MS)
        s.recorder = rec
      })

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
      const message = err instanceof Error ? err.message : String(err)
      setError(message)
    }
  }, [socket, token, scope, snap, finish])

  const toggleMute = useCallback(() => {
    const s = session.current
    if (!s) return
    const next = !muted
    s.mic.getAudioTracks().forEach((t) => (t.enabled = !next))
    setMuted(next)
  }, [muted])

  const api = useMemo<LiveApi>(
    () => ({
      connected,
      phase,
      open: () => {
        setError(null)
        setConsent(true)
      },
    }),
    [connected, phase],
  )

  return (
    <LiveCtx.Provider value={api}>
      {children}
      <LiveConsentDialog
        open={consent}
        onOpenChange={setConsent}
        starting={phase === 'starting'}
        error={error}
        onStart={() => void start()}
      />
      <LiveOverlay
        live={phase === 'live'}
        startedAt={startedAt}
        muted={muted}
        onMute={toggleMute}
        onStop={() => void finish(true)}
        mark={mark}
        confirm={confirm}
        onAnswer={(yes) => confirmAnswer.current?.(yes)}
        notice={notice}
      />
    </LiveCtx.Provider>
  )
}
