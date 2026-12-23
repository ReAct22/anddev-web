const dateFmt = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric" })
const dateFmtEn = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" })
const monthFmt = new Intl.DateTimeFormat("id-ID", { month: "short" })
const rupiah = new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 })

export const formatDate = (v, bahasa) => (v ? (bahasa === "en" ? dateFmtEn : dateFmt).format(new Date(v)) : "-")
export const formatMonth = (yyyyMm) => monthFmt.format(new Date(`${yyyyMm}-01T00:00:00`))
export const formatRupiah = (n) => rupiah.format(Number(n) || 0)

/** yyyy-mm-dd menurut jam lokal (toISOString memakai UTC dan bisa mundur sehari) */
export function toYmd(v = new Date()) {
  const d = new Date(v)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
}

export function formatBytes(b = 0) {
  if (b < 1024) return `${b} B`
  if (b < 1024 ** 2) return `${(b / 1024).toFixed(1)} KB`
  return `${(b / 1024 ** 2).toFixed(1)} MB`
}

export function timeAgo(v) {
  const diff = (Date.now() - new Date(v).getTime()) / 1000
  if (diff < 60) return "baru saja"
  if (diff < 3600) return `${Math.floor(diff / 60)} menit lalu`
  if (diff < 86400) return `${Math.floor(diff / 3600)} jam lalu`
  if (diff < 172800) return "kemarin"
  if (diff < 604800) return `${Math.floor(diff / 86400)} hari lalu`
  return formatDate(v)
}

export const initials = (name = "") =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("")

export function isValidUrl(v) {
  try {
    const u = new URL(v)
    return u.protocol === "http:" || u.protocol === "https:"
  } catch {
    return false
  }
}
