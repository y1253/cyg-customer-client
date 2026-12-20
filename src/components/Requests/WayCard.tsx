export function WayCard({
  icon,
  title,
  hint,
  onClick,
}: {
  icon: React.ReactNode
  title: string
  hint: string
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex flex-col items-start gap-1.5 rounded-xl px-4 py-3.5 text-left ring-1 ring-black/10 transition-colors hover:bg-brand/5 hover:ring-brand/40"
    >
      <span className="flex size-9 items-center justify-center rounded-lg bg-brand/10 text-brand">{icon}</span>
      <span className="font-medium text-[#0B1C2C]">{title}</span>
      <span className="text-xs text-muted-foreground">{hint}</span>
    </button>
  )
}
