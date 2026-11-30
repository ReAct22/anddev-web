// Semua akses data lewat sini. Path endpoint & payload di bawah = kontrak di README-API.md.
// Ubah di dua tempat bila mengganti.
import { api, tokenStore, pick } from "@/lib/api"

// Field yang boleh dikirim per resource (id, timestamp, relasi, total, number, portal_token diatur server)
const INQUIRY_FIELDS = ["name", "contact", "service", "package", "message", "channel", "company_website"]
const CLIENT_FIELDS = ["name", "company", "email", "phone", "service", "source", "website", "status", "notes"]
const PROJECT_FIELDS = ["title", "client_id", "service", "status", "progress", "start_date", "due_date", "budget", "url", "url_visible", "description", "milestones"]
const INVOICE_FIELDS = ["client_id", "project_id", "issue_date", "due_date", "status", "notes", "items"]
const PRODUCT_FIELDS = ["name", "slug", "summary", "description", "price", "image_url", "status", "sort_order"]
const PORTFOLIO_FIELDS = ["title", "slug", "headline", "summary", "type", "role", "duration", "image_url", "tags", "stack", "problem", "solution", "result", "demo_url", "cta", "status", "sort_order"]
const SETTING_GROUPS = ["profile", "business", "invoice", "notifications"]

// ---------- Auth (Laravel Sanctum token) ----------
export const authService = {
  async login({ email, password }) {
    const res = await api.post("/auth/login", { email, password, device_name: "web" }, { auth: false })
    tokenStore.set(res.token)
    return res
  },
  me: () => api.get("/auth/me"),
  async logout() {
    try {
      await api.post("/auth/logout")
    } finally {
      tokenStore.clear()
    }
  },
}

// ---------- Publik: form kontak, portal klien, katalog produk ----------
export const publicService = {
  // keepalive: request tetap terkirim walau pengunjung langsung pindah ke WhatsApp/email
  submitInquiry: (values) => api.post("/public/inquiries", pick(values, INQUIRY_FIELDS), { auth: false, keepalive: true }),
  // Progres proyek tanpa login, via token unik
  portal: (token) => api.get(`/public/portal/${token}`, null, { auth: false }),
  // Hanya produk berstatus published, urut sort_order lalu nama
  products: (params = { per_page: 100 }) => api.get("/public/products", params, { auth: false }),
  // Studi kasus /proyek: hanya status published. Detail draf/tidak ada -> 404
  portfolios: (params = { per_page: 100 }) => api.get("/public/portfolios", params, { auth: false }),
  portfolio: (slug) => api.get(`/public/portfolios/${encodeURIComponent(slug)}`, null, { auth: false }),
}

// ---------- Dashboard ----------
export const dashboardService = {
  stats: () => api.get("/admin/dashboard"),
}

// ---------- Inquiry ----------
export const inquiryService = {
  list: (params) => api.get("/admin/inquiries", params),
  get: (id) => api.get(`/admin/inquiries/${id}`),
  update: (id, payload) => api.patch(`/admin/inquiries/${id}`, pick(payload, ["status"])),
  remove: (id) => api.delete(`/admin/inquiries/${id}`),
  // Ubah inquiry jadi klien baru; backend mengisi client_id dan status=converted
  convert: (id) => api.post(`/admin/inquiries/${id}/convert`),
}

// ---------- Klien ----------
export const clientService = {
  list: (params) => api.get("/admin/clients", params),
  get: (id) => api.get(`/admin/clients/${id}`),
  create: (values) => api.post("/admin/clients", pick(values, CLIENT_FIELDS)),
  update: (id, values) => api.put(`/admin/clients/${id}`, pick(values, CLIENT_FIELDS)),
  remove: (id) => api.delete(`/admin/clients/${id}`),
  // Daftar ringkas untuk dropdown
  options: () => api.get("/admin/clients", { per_page: 100, fields: "id,name,company" }),
}

// ---------- Proyek ----------
export const projectService = {
  list: (params) => api.get("/admin/projects", params),
  get: (id) => api.get(`/admin/projects/${id}`),
  create: (values) => api.post("/admin/projects", pick(values, PROJECT_FIELDS)),
  // Update parsial: kirim hanya field yang berubah, mis. { milestones: [...] }
  update: (id, values) => api.put(`/admin/projects/${id}`, pick(values, PROJECT_FIELDS)),
  remove: (id) => api.delete(`/admin/projects/${id}`),

  uploadFile(id, file, { visible_to_client = false } = {}) {
    const fd = new FormData()
    fd.append("file", file)
    fd.append("visible_to_client", visible_to_client ? "1" : "0")
    return api.post(`/admin/projects/${id}/files`, fd)
  },
  updateFile: (id, fileId, payload) => api.patch(`/admin/projects/${id}/files/${fileId}`, pick(payload, ["visible_to_client"])),
  deleteFile: (id, fileId) => api.delete(`/admin/projects/${id}/files/${fileId}`),
  regeneratePortal: (id) => api.post(`/admin/projects/${id}/portal-token`),
}

// ---------- Invoice ----------
export const invoiceService = {
  list: (params) => api.get("/admin/invoices", params),
  get: (id) => api.get(`/admin/invoices/${id}`),
  create: (values) => api.post("/admin/invoices", pick(values, INVOICE_FIELDS)),
  update: (id, values) => api.put(`/admin/invoices/${id}`, pick(values, INVOICE_FIELDS)),
  remove: (id) => api.delete(`/admin/invoices/${id}`),
}

// ---------- Produk ----------
export const productService = {
  list: (params) => api.get("/admin/products", params),
  get: (id) => api.get(`/admin/products/${id}`),
  create: (values) => api.post("/admin/products", pick(values, PRODUCT_FIELDS)),
  update: (id, values) => api.put(`/admin/products/${id}`, pick(values, PRODUCT_FIELDS)),
  remove: (id) => api.delete(`/admin/products/${id}`),
}

// ---------- Portofolio (studi kasus, terpisah dari proyek klien) ----------
export const portfolioService = {
  list: (params) => api.get("/admin/portfolios", params),
  get: (id) => api.get(`/admin/portfolios/${id}`),
  create: (values) => api.post("/admin/portfolios", pick(values, PORTFOLIO_FIELDS)),
  update: (id, values) => api.put(`/admin/portfolios/${id}`, pick(values, PORTFOLIO_FIELDS)),
  remove: (id) => api.delete(`/admin/portfolios/${id}`),
}

// ---------- Pengaturan ----------
export const settingService = {
  get: () => api.get("/admin/settings"),
  update: (values) => api.put("/admin/settings", pick(values, SETTING_GROUPS)),
}
