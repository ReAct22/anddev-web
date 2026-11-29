/* eslint-disable react-refresh/only-export-components */
// Komponen bersama panel admin.
import { useEffect, useState } from "react"
import { Controller } from "react-hook-form"
import { toast } from "sonner"
import { Search, Inbox, ExternalLink } from "lucide-react"
import { isValidUrl } from "@/lib/format"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { TableCell, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Seo } from "@/components/site/primitives"
import { cn } from "@/lib/utils"

export function PageHeader({ title, description, actions }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <Seo title={`${title} · Admin`} noindex />
      <div>
        <h1 className="font-heading text-2xl font-bold tracking-tight">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  )
}

/** Input pencarian dengan debounce 300 ms */
export function SearchInput({ value, onChange, placeholder = "Cari…", className }) {
  const [v, setV] = useState(value)
  useEffect(() => {
    const t = setTimeout(() => v !== value && onChange(v), 300)
    return () => clearTimeout(t)
  }, [v, value, onChange])
  return (
    <div className={cn("relative", className)}>
      <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input type="search" value={v} onChange={(e) => setV(e.target.value)} placeholder={placeholder} className="pl-8" aria-label={placeholder} />
    </div>
  )
}

/** Dropdown filter. options: [{ value, label }]. Nilai "" = semua. */
export function FilterSelect({ value, onChange, options, allLabel = "Semua status", className }) {
  return (
    <Select value={value || "all"} onValueChange={(v) => onChange(v === "all" ? "" : v)}>
      <SelectTrigger className={cn("w-44", className)} aria-label={allLabel}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">{allLabel}</SelectItem>
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

export function Pager({ meta, onPage }) {
  if (!meta) return null
  const { current_page, last_page, total, per_page } = meta
  const from = total ? (current_page - 1) * per_page + 1 : 0
  const to = Math.min(current_page * per_page, total)
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t px-4 py-3 text-sm text-muted-foreground">
      <span>
        {from}–{to} dari {total}
      </span>
      <div className="flex gap-2">
        <Button variant="outline" size="sm" disabled={current_page <= 1} onClick={() => onPage(current_page - 1)}>
          Sebelumnya
        </Button>
        <Button variant="outline" size="sm" disabled={current_page >= last_page} onClick={() => onPage(current_page + 1)}>
          Berikutnya
        </Button>
      </div>
    </div>
  )
}

export function TableState({ loading, error, empty, cols, emptyText = "Belum ada data.", onRetry }) {
  if (loading)
    return [...Array(4)].map((_, i) => (
      <TableRow key={i}>
        <TableCell colSpan={cols}>
          <Skeleton className="h-6 w-full" />
        </TableCell>
      </TableRow>
    ))
  if (error)
    return (
      <TableRow>
        <TableCell colSpan={cols} className="py-10 text-center text-sm">
          <p className="text-destructive">{error.message}</p>
          {onRetry && (
            <Button variant="outline" size="sm" className="mt-3" onClick={onRetry}>
              Coba lagi
            </Button>
          )}
        </TableCell>
      </TableRow>
    )
  if (empty)
    return (
      <TableRow>
        <TableCell colSpan={cols} className="py-12 text-center text-sm text-muted-foreground">
          <Inbox className="mx-auto mb-2 size-6" />
          {emptyText}
        </TableCell>
      </TableRow>
    )
  return null
}

export function ConfirmDelete({ title = "Hapus data ini?", description = "Tindakan ini tidak bisa dibatalkan.", onConfirm, children }) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>{children}</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Batal</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={() => attempt(onConfirm)}>
            Hapus
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

export function FormField({ id, label, error, hint, className, children, required }) {
  return (
    <div className={cn("grid gap-2", className)}>
      {label && (
        <Label htmlFor={id}>
          {label}
          {required && <span className="text-destructive">*</span>}
        </Label>
      )}
      {children}
      {error ? <p className="text-sm text-destructive">{error}</p> : hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  )
}

/** Select untuk react-hook-form. options: [{ value, label }]. Nilai kosong memakai "__none". */
export function ControlledSelect({ control, name, id, options, placeholder = "Pilih…", noneLabel }) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <Select value={field.value === "" || field.value == null ? (noneLabel ? "__none" : "") : String(field.value)} onValueChange={(v) => field.onChange(v === "__none" ? "" : v)}>
          <SelectTrigger id={id ?? name} className="w-full">
            <SelectValue placeholder={placeholder} />
          </SelectTrigger>
          <SelectContent>
            {noneLabel && <SelectItem value="__none">{noneLabel}</SelectItem>}
            {options.map((o) => (
              <SelectItem key={o.value} value={String(o.value)}>
                {o.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
    />
  )
}

/** Input URL + tombol Cek (buka di tab baru bila http/https valid) */
export function UrlInput({ id, register, value, onInvalid }) {
  return (
    <div className="flex gap-2">
      <Input id={id} type="url" inputMode="url" placeholder="https://" {...register} />
      <Button
        type="button"
        variant="outline"
        onClick={() => {
          if (isValidUrl(value)) window.open(value, "_blank", "noopener")
          else onInvalid?.()
        }}
      >
        <ExternalLink /> Cek
      </Button>
    </div>
  )
}

/**
 * Jalankan aksi (hapus, ubah status, dsb.) dan tampilkan error API sebagai toast.
 * Pesan 422 diambil dari error field pertama, lebih jelas daripada "(dan N kesalahan lain)".
 */
export async function attempt(fn, successMessage) {
  try {
    const res = await fn()
    if (successMessage) toast.success(successMessage)
    return res
  } catch (err) {
    toast.error(firstError(err))
    return undefined
  }
}

export const firstError = (err) => Object.values(err?.errors ?? {})[0]?.[0] || err?.message || "Terjadi kesalahan."

/**
 * Gabungkan error validasi Laravel (422) ke react-hook-form. Kunci bersarang memakai titik
 * (items.0.qty, business.whatsapp) dan langsung cocok dengan nama field RHF.
 * Error untuk array utuh ("items", "milestones") ditaruh di `.root`.
 */
export function applyServerErrors(err, setError, { arrays = ["items", "milestones"] } = {}) {
  if (err?.status === 422 && err.errors && Object.keys(err.errors).length) {
    Object.entries(err.errors).forEach(([k, msgs]) => setError(arrays.includes(k) ? `${k}.root` : k, { message: msgs[0] }))
    toast.error(firstError(err))
    return true
  }
  return false
}

/** State daftar: search/status/page disimpan bersama */
export function useListParams(initial = {}) {
  const [params, setParams] = useState({ search: "", status: "", page: 1, per_page: 10, ...initial })
  const set = (patch) => setParams((p) => ({ ...p, page: 1, ...patch }))
  return [params, set]
}
