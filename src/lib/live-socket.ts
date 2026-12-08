/**
 * 2026-12-08: the dashboard's own websocket to the customer API (`/api/live/ws`), opened as
 * soon as a dashboard page loads and kept open (reconnecting with backoff). The first frame
 * says who we are (`{type: 'auth', token}` — a browser cannot set headers on a websocket).
 * Live assistance rides on it: the pointer, pictures of the tab and the recording go up, the
 * agent's commands come down.
 */
export type LiveMessage = { type: string } & Record<string, unknown>
type Listener = (msg: LiveMessage) => void

export class LiveSocket {
  private ws: WebSocket | null = null
  private ready = false
  private closed = false
  private retry = 0
  private timer: ReturnType<typeof setTimeout> | null = null
  private readonly listeners = new Set<Listener>()
  private readonly readyListeners = new Set<(ready: boolean) => void>()

  private readonly token: string

  constructor(token: string) {
    this.token = token
    this.open()
  }

  get isReady(): boolean {
    return this.ready
  }

  private open() {
    if (this.closed) return
    const url = `${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/api/live/ws`
    const ws = new WebSocket(url)
    ws.binaryType = 'arraybuffer'
    this.ws = ws
    ws.onopen = () => ws.send(JSON.stringify({ type: 'auth', token: this.token }))
    ws.onmessage = (e) => {
      if (typeof e.data !== 'string') return
      let msg: LiveMessage
      try {
        msg = JSON.parse(e.data) as LiveMessage
      } catch {
        return
      }
      if (msg.type === 'ready') {
        this.retry = 0
        this.setReady(true)
        return
      }
      this.listeners.forEach((l) => l(msg))
    }
    ws.onclose = (e) => {
      this.setReady(false)
      this.ws = null
      // 4001 = the token was refused: a new sign-in makes a new socket.
      if (this.closed || e.code === 4001) return
      const wait = Math.min(30_000, 1000 * 2 ** this.retry++)
      this.timer = setTimeout(() => this.open(), wait)
    }
  }

  private setReady(v: boolean) {
    this.ready = v
    this.readyListeners.forEach((l) => l(v))
  }

  send(msg: LiveMessage): boolean {
    if (!this.ready || this.ws?.readyState !== WebSocket.OPEN) return false
    this.ws.send(JSON.stringify(msg))
    return true
  }

  sendBinary(data: ArrayBuffer): boolean {
    if (!this.ready || this.ws?.readyState !== WebSocket.OPEN) return false
    this.ws.send(data)
    return true
  }

  on(l: Listener): () => void {
    this.listeners.add(l)
    return () => void this.listeners.delete(l)
  }

  onReady(l: (ready: boolean) => void): () => void {
    this.readyListeners.add(l)
    return () => void this.readyListeners.delete(l)
  }

  close() {
    this.closed = true
    if (this.timer) clearTimeout(this.timer)
    this.ws?.close()
    this.setReady(false)
  }
}
