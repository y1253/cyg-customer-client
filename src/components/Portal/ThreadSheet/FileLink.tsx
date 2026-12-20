import { FileText } from 'lucide-react'

export function FileLink({ href, name }: { href: string; name: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="mt-1.5 inline-flex items-center gap-1.5 rounded-lg bg-black/5 px-2 py-1 text-xs underline-offset-2 hover:underline"
    >
      <FileText className="h-3.5 w-3.5" /> {name}
    </a>
  )
}
