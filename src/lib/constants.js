// Nilai enum yang dipakai bersama frontend dan backend. Harus sama dengan README-API.md §4.

export const INQUIRY_STATUS = {
  new: { label: "Baru", tone: "brand" },
  contacted: { label: "Dihubungi", tone: "warning" },
  converted: { label: "Jadi klien", tone: "success" },
  archived: { label: "Diarsipkan", tone: "muted" },
}

export const ROLES = {
  admin: { label: "Admin", tone: "brand" },
  staff: { label: "Staf", tone: "muted" },
}

export const ACCOUNT_STATUS = {
  active: { label: "Aktif", tone: "success" },
  inactive: { label: "Nonaktif", tone: "muted" },
}

export const CLIENT_STATUS = {
  lead: { label: "Prospek", tone: "brand" },
  active: { label: "Aktif", tone: "success" },
  completed: { label: "Selesai", tone: "muted" },
  inactive: { label: "Tidak aktif", tone: "muted" },
}

export const PROJECT_STATUS = {
  planning: { label: "Perencanaan", tone: "muted" },
  in_progress: { label: "Dikerjakan", tone: "brand" },
  review: { label: "Review klien", tone: "warning" },
  completed: { label: "Selesai", tone: "success" },
  on_hold: { label: "Ditunda", tone: "muted" },
}

export const INVOICE_STATUS = {
  draft: { label: "Draf", tone: "muted" },
  sent: { label: "Terkirim", tone: "brand" },
  paid: { label: "Lunas", tone: "success" },
  overdue: { label: "Jatuh tempo", tone: "danger" },
  cancelled: { label: "Dibatalkan", tone: "muted" },
}

export const PRODUCT_STATUS = {
  draft: { label: "Draf", tone: "muted" },
  published: { label: "Tayang", tone: "success" },
}

// Status landing page dihitung dari is_published dan has_unpublished_changes, bukan enum di API
export const LANDING_STATUS = {
  draft: { label: "Draf", tone: "muted" },
  published: { label: "Tayang", tone: "success" },
  changed: { label: "Ada perubahan belum tayang", tone: "warning" },
}
export const landingStatus = (p) => (!p.is_published ? "draft" : p.has_unpublished_changes ? "changed" : "published")

export const CRM_STAGE = {
  new: { label: "Baru", tone: "brand" },
  discussion: { label: "Diskusi", tone: "warning" },
  proposal: { label: "Penawaran", tone: "warning" },
  won: { label: "Deal", tone: "success" },
  lost: { label: "Tidak jadi", tone: "muted" },
}

export const CLIENT_SOURCES = [
  { value: "website", label: "Form website" },
  { value: "whatsapp", label: "WhatsApp" },
  { value: "referral", label: "Rekomendasi" },
  { value: "social", label: "Media sosial" },
  { value: "marketplace", label: "Platform freelance" },
  { value: "other", label: "Lainnya" },
]

export const PACKAGES = ["Basic", "Pro", "Custom"]

export const toOptions = (map) => Object.entries(map).map(([value, v]) => ({ value, label: v.label }))
