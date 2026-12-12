import { cn } from "@/lib/utils"

/** Logo resmi AndDev: kotak berisi huruf A dan D ungu. Kotaknya mengikuti warna teks agar terbaca di kedua tema. */
export function LogoMark({ className }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden className={cn("size-8 text-foreground", className)}>
      <rect width="64" height="64" rx="14" fill="currentColor" />
      <path className="fill-background" d="M10.31 43h5.74l1.42-4.64h7.26L26.21 43h5.8l-7.5-21.83h-6.92ZM18.68 34.4l.3-.94c.71-2.47 1.36-5.23 2.02-8.17.7 2.93 1.42 5.68 2.18 8.17l.3.94Z" />
      <path className="fill-[#a78bfa] dark:fill-[#7c3aed]" d="M42.43 43c6.64 0 10.74-4.1 10.74-10.91s-4.1-10.92-10.74-10.92H34.4V43Zm-2.86-4.42V25.6h2.57c3.82 0 5.86 1.75 5.86 6.49 0 4.73-2.04 6.49-5.79 6.49Z" />
    </svg>
  )
}

export function Logo({ className }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5 text-lg font-bold tracking-tight", className)}>
      <LogoMark />
      <span>
        And<span className="text-brand">Dev</span>
      </span>
    </span>
  )
}

export function WhatsAppIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={cn("size-4", className)}>
      <path d="M20.52 3.48A11.8 11.8 0 0 0 12.04 0C5.42 0 .06 5.36.06 11.97c0 2.11.55 4.17 1.6 5.99L0 24l6.2-1.63a11.95 11.95 0 0 0 5.83 1.49h.01c6.61 0 11.97-5.36 11.97-11.97 0-3.2-1.25-6.2-3.49-8.41Zm-8.48 18.4h-.01a9.93 9.93 0 0 1-5.06-1.39l-.36-.21-3.68.97.98-3.59-.24-.37a9.9 9.9 0 0 1-1.52-5.32c0-5.48 4.46-9.94 9.95-9.94 2.65 0 5.15 1.04 7.02 2.92a9.86 9.86 0 0 1 2.91 7.03c0 5.48-4.46 9.9-9.99 9.9Zm5.45-7.42c-.3-.15-1.77-.87-2.04-.97-.28-.1-.48-.15-.68.15-.2.3-.78.97-.96 1.17-.18.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.18-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.68-1.63-.93-2.24-.24-.58-.49-.5-.68-.51h-.58c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.49s1.07 2.89 1.22 3.09c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.7.63.71.23 1.36.2 1.87.12.57-.09 1.77-.72 2.02-1.42.25-.7.25-1.3.17-1.42-.07-.13-.27-.2-.57-.35Z" />
    </svg>
  )
}
