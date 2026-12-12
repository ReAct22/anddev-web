import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

const TONES = {
  brand: "bg-brand/10 text-brand border-brand/20",
  success: "bg-green-500/10 text-green-800 dark:text-green-400 border-green-500/20",
  warning: "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20",
  danger: "bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/20",
  muted: "bg-muted text-muted-foreground border-transparent",
}

/** map: salah satu objek STATUS di lib/constants.js */
export function StatusBadge({ map, value, className }) {
  const s = map[value] ?? { label: value ?? "-", tone: "muted" }
  return (
    <Badge variant="outline" className={cn(TONES[s.tone], className)}>
      {s.label}
    </Badge>
  )
}
