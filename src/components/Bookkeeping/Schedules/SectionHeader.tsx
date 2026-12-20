export function SectionHeader({ title, count }: { title: string; count: number }) {
  return (
    <div className="flex items-center justify-between border-b bg-muted/40 px-4 py-2 sm:px-5 [&:not(:first-child)]:border-t">
      <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">{title}</p>
      <p className="text-xs text-muted-foreground">{count}</p>
    </div>
  )
}
