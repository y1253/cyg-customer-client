import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useRouteError } from 'react-router-dom'
import { Button } from '@/components/ui/button'

/** Shown instead of a page that crashed while rendering (the router's `errorElement`). */
export function RouteError() {
  const error = useRouteError()
  const { t } = useTranslation('common')
  useEffect(() => {
    console.error(error)
  }, [error])
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="text-xl font-semibold text-[#0B1C2C]">{t('routeError.title')}</h1>
      <p className="max-w-md text-sm text-muted-foreground">{t('routeError.text')}</p>
      <div className="flex gap-2">
        <Button onClick={() => window.location.reload()}>{t('routeError.reload')}</Button>
        <Button variant="outline" render={<Link to="/" />} nativeButton={false}>
          {t('routeError.home')}
        </Button>
      </div>
    </div>
  )
}
