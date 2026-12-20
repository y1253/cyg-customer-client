export function EditorSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-xs font-medium text-[#0B1C2C]">{title}</p>
      {children}
    </div>
  )
}
