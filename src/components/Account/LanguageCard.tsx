import { useTranslation } from 'react-i18next'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { setLang, type Lang } from '@/i18n'

/** Français / English — the same choice as the switch in the sidebar (Quebec's Charter). */
export function LanguageCard() {
  const { t, i18n } = useTranslation(['dashboard', 'common'])
  // From the hook, so a change made elsewhere (the sidebar switch) re-renders it.
  const lang: Lang = i18n.resolvedLanguage === 'en' ? 'en' : 'fr'
  return (
    <Card className="mt-6 max-w-2xl rounded-2xl border-0 py-8 shadow-sm ring-1 ring-black/5">
      <CardHeader className="px-8">
        <CardTitle className="text-lg font-bold text-[#0B1C2C]">{t('account.language.title')}</CardTitle>
        <CardDescription>{t('account.language.description')}</CardDescription>
      </CardHeader>
      <CardContent className="px-8">
        <Label htmlFor="language" className="sr-only">
          {t('account.language.label')}
        </Label>
        <Select value={lang} onValueChange={(v) => v && setLang(v as Lang)}>
          <SelectTrigger id="language" className="h-11 w-full sm:w-64">
            <SelectValue>{(v: Lang) => t(`common:lang.${v}`)}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="fr" lang="fr">
              {t('common:lang.fr')}
            </SelectItem>
            <SelectItem value="en" lang="en">
              {t('common:lang.en')}
            </SelectItem>
          </SelectContent>
        </Select>
      </CardContent>
    </Card>
  )
}
