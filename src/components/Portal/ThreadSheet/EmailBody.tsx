import { useMemo, useRef, useState } from 'react'
import { type PortalEmailAttachment } from '@/api/portal'
import i18n from '@/i18n'

/**
 * The email's own HTML in a sandboxed iframe: no scripts, links open in a new tab, and
 * inline `cid:` images point at the attachment route. Sized to its content.
 */
export function EmailBody({
  html,
  attachments,
  urlFor,
}: {
  html: string
  attachments: PortalEmailAttachment[]
  urlFor: (a: PortalEmailAttachment) => string
}) {
  const ref = useRef<HTMLIFrameElement>(null)
  const [height, setHeight] = useState(120)
  const doc = useMemo(() => {
    const body = html.replace(/src\s*=\s*(["']?)cid:([^"'>\s]+)\1/gi, (match, _q: string, cid: string) => {
      const att = attachments.find((a) => a.contentId && a.contentId === cid)
      return att ? `src="${urlFor(att)}"` : match
    })
    return `<!doctype html><html><head><meta charset="utf-8"><base target="_blank"><style>body{margin:0;font-family:system-ui,sans-serif;font-size:14px;color:#1f2937;word-break:break-word}img{max-width:100%;height:auto}</style></head><body>${body}</body></html>`
    // urlFor is rebuilt every render; the html and attachments are what matter.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [html, attachments])

  return (
    <iframe
      ref={ref}
      title={i18n.t('portal:sheet.emailFrame')}
      sandbox="allow-same-origin allow-popups allow-popups-to-escape-sandbox"
      srcDoc={doc}
      className="w-full border-0"
      style={{ height }}
      onLoad={() => {
        const h = ref.current?.contentDocument?.documentElement.scrollHeight
        if (h) setHeight(h + 8)
      }}
    />
  )
}
