import { useTranslation } from 'react-i18next'
import { linkParts } from '@/lib/assistant'
import { cn } from '@/lib/utils'

/** The text of a message, with any link it carries clickable (the AI sends file links). */
export function MessageText({ text, own }: { text: string; own: boolean }) {
  const { t } = useTranslation(['assistant', 'common'])
  return (
    <p className="break-words whitespace-pre-wrap">
      {linkParts(text).map((p, i) =>
        p.href ? (
          <a
            key={i}
            href={p.href}
            target="_blank"
            rel="noreferrer"
            className={cn('break-all underline underline-offset-2', own ? 'text-white' : 'text-[#1f8f86]')}
          >
            {p.href.includes('/api/f/') ? t('chat.openFile') : p.text}
          </a>
        ) : (
          <span key={i}>{p.text}</span>
        ),
      )}
    </p>
  )
}
