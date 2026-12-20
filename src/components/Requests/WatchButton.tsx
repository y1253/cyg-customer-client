import { useState } from 'react'
import { Loader2, Video } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { fetchRequestVideoUrl, type FeatureRequest, type RequestVideo } from '@/api/featureRequests'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useAuth } from '@/context/AuthContext'

/** One of their own videos (a screen recording or a live session's piece), streamed with seeking. */
export function WatchButton({ request: r, video, n }: { request: FeatureRequest; video: RequestVideo; n: number | null }) {
  const { t } = useTranslation(['dashboard', 'common'])
  const { token } = useAuth()
  const [url, setUrl] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  if (video.status === 'PROCESSING')
    return (
      <span className="inline-flex items-center gap-1 text-muted-foreground">
        <Loader2 className="size-3 animate-spin" /> {t('requests.videoProcessing')}
      </span>
    )

  const open = () => {
    if (!token) return
    setError(null)
    setLoading(true)
    fetchRequestVideoUrl(token, video.id)
      .then(setUrl)
      .catch((e: unknown) => setError(e instanceof Error ? e.message : String(e)))
      .finally(() => setLoading(false))
  }

  return (
    <>
      <Button size="sm" variant="outline" onClick={open} disabled={loading} className="h-7 gap-1.5">
        {loading ? <Loader2 className="size-3.5 animate-spin" /> : <Video className="size-3.5" />}
        {n === null ? t('requests.watch') : t('requests.watchNumbered', { n })}
      </Button>
      {error && <span className="text-destructive">{error}</span>}
      <Dialog open={url !== null} onOpenChange={(o) => !o && setUrl(null)}>
        <DialogContent className="sm:max-w-4xl">
          <DialogHeader>
            <DialogTitle>{r.summary}</DialogTitle>
            <DialogDescription>{t('requests.watchHint')}</DialogDescription>
          </DialogHeader>
          {url && (
            <video controls autoPlay preload="metadata" src={url} className="max-h-[70vh] w-full rounded-lg bg-black" />
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
