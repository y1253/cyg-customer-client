export function ChoiceButton({
  icon,
  title,
  text,
  onClick,
}: {
  icon: React.ReactNode
  title: string
  text: string
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex flex-col items-start gap-2 rounded-xl border p-4 text-left transition-colors hover:border-brand hover:bg-brand/5"
    >
      <span className="flex size-9 items-center justify-center rounded-full bg-brand/10 text-brand">{icon}</span>
      <span className="font-medium text-[#0B1C2C]">{title}</span>
      <span className="text-xs text-muted-foreground">{text}</span>
    </button>
  )
}
