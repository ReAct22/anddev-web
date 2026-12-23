// Semua akses data lewat sini. Path endpoint & payload di bawah = kontrak di README-API.md.
// Ubah di dua tempat bila mengganti.
import { api, ApiError, tokenStore, pick } from "@/lib/api"

// Field yang boleh dikirim per resource (id, timestamp, relasi, total, number, portal_token diatur server)
const INQUIRY_FIELDS = ["name", "contact", "service", "package", "message", "channel", "company_website"]
const CLIENT_FIELDS = ["name", "company", "email", "phone", "service", "source", "website", "status", "notes"]
const CRM_FIELDS = ["name", "phone", "email", "service", "source", "stage", "value", "follow_up_on"]
const PROMO_POST_FIELDS = ["line", "title", "format", "caption", "status", "scheduled_on"]
const CAMPAIGN_FIELDS = ["line", "name", "platform", "starts_on", "ends_on", "budget", "spent", "results"]
const PROJECT_FIELDS = ["title", "client_id", "service", "status", "progress", "start_date", "due_date", "budget", "url", "url_visible", "description", "milestones"]
const INVOICE_FIELDS = ["client_id", "project_id", "issue_date", "due_date", "status", "notes", "items"]
const PRODUCT_FIELDS = ["name", "slug", "summary", "description", "price", "image_url", "status", "sort_order"]
const PORTFOLIO_FIELDS = ["title", "slug", "headline", "summary", "type", "role", "duration", "image_url", "tags", "stack", "problem", "solution", "result", "demo_url", "cta", "status", "sort_order"]
const STUDIO_FIELDS = ["title", "intro", "story", "photo", "stack", "values", "experience"]
const PLANNER_BOARD_FIELDS = ["name", "description", "status", "sort_order"]
const PLANNER_TASK_FIELDS = ["board_id", "title", "description", "status", "priority", "category", "due_date", "position"]
const LANDING_FIELDS = ["name", "slug", "service"]
const WHATSAPP_FIELDS = ["token", "app_secret", "phone_number_id", "business_account_id", "verify_token", "admin_number", "template", "language", "api_version"]
const USER_FIELDS = ["name", "email", "password", "role", "permissions", "is_active"]
const SETTING_GROUPS = ["business", "invoice", "notifications"]

// ---------- Auth (Laravel Sanctum token) ----------
export const authService = {
  async login({ email, password }) {
    const res = await api.post("/auth/login", { email, password, device_name: "web" }, { auth: false })
    tokenStore.set(res.token)
    return res
  },
  me: () => api.get("/auth/me"),
  updateProfile: (values) => api.put("/auth/profile", pick(values, ["name", "email"])),
  updatePassword: (values) => api.put("/auth/password", pick(values, ["current_password", "password", "password_confirmation"])),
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
  studio: () => api.get("/public/studio", null, { auth: false }),
  // Kamus Inggris situs utama: { "teks Indonesia": "teks Inggris" }, kosong bila belum diaktifkan
  translations: () => api.get("/public/translations", null, { auth: false }),
  // Landing page dari builder: versi tayang lewat slug, draf lewat token preview
  landingPage: (slug) => api.get(`/public/landing-pages/${encodeURIComponent(slug)}`, null, { auth: false }),
  landingPreview: (token) => api.get(`/public/landing-previews/${encodeURIComponent(token)}`, null, { auth: false }),
  submitLead: (slug, values) =>
    api.post(`/public/landing-pages/${encodeURIComponent(slug)}/leads`, pick(values, ["name", "contact", "message", "company_website"]), { auth: false }),
}

// ---------- Akun & akses (khusus admin) ----------
export const userService = {
  list: (params) => api.get("/admin/users", params),
  get: (id) => api.get(`/admin/users/${id}`),
  create: (values) => api.post("/admin/users", pick(values, USER_FIELDS)),
  // password kosong = tidak diganti
  update: (id, values) => api.put(`/admin/users/${id}`, pick(values, USER_FIELDS)),
  remove: (id) => api.delete(`/admin/users/${id}`),
}

// ---------- Dashboard ----------
// Angka dari modul yang tidak bisa dibuka akun ini tidak ikut dikirim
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

// ---------- CRM ----------
// Semua aksi yang mengubah kontak (kecuali read/remove) mengembalikan detail kontak terbaru.
export const crmService = {
  summary: () => api.get("/admin/crm/summary"),
  list: (params) => api.get("/admin/crm/contacts", params),
  get: (id) => api.get(`/admin/crm/contacts/${id}`),
  create: (values) => api.post("/admin/crm/contacts", pick(values, CRM_FIELDS)),
  update: (id, values) => api.patch(`/admin/crm/contacts/${id}`, pick(values, CRM_FIELDS)),
  remove: (id) => api.delete(`/admin/crm/contacts/${id}`),
  read: (id) => api.post(`/admin/crm/contacts/${id}/read`),
  // { via: "whatsapp" | "manual", body?, template?, direction? }
  send: (id, payload) => api.post(`/admin/crm/contacts/${id}/messages`, pick(payload, ["via", "body", "template", "direction"])),
  addNote: (id, body) => api.post(`/admin/crm/contacts/${id}/notes`, { body }),
  removeNote: (id, noteId) => api.delete(`/admin/crm/contacts/${id}/notes/${noteId}`),
  convert: (id) => api.post(`/admin/crm/contacts/${id}/convert`),
  templates: () => api.get("/admin/crm/templates"),
}

// ---------- Sosmed & iklan ----------
export const promoService = {
  // { from, to } atau { open_until }
  posts: (params) => api.get("/admin/promo/posts", params),
  createPost: (values) => api.post("/admin/promo/posts", pick(values, PROMO_POST_FIELDS)),
  updatePost: (id, values) => api.patch(`/admin/promo/posts/${id}`, pick(values, PROMO_POST_FIELDS)),
  removePost: (id) => api.delete(`/admin/promo/posts/${id}`),
  campaigns: () => api.get("/admin/promo/campaigns"),
  createCampaign: (values) => api.post("/admin/promo/campaigns", pick(values, CAMPAIGN_FIELDS)),
  updateCampaign: (id, values) => api.patch(`/admin/promo/campaigns/${id}`, pick(values, CAMPAIGN_FIELDS)),
  removeCampaign: (id) => api.delete(`/admin/promo/campaigns/${id}`),
  setLimit: (monthly_limit) => api.put("/admin/promo/limit", { monthly_limit }),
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

// ---------- Media: upload gambar produk & portofolio ke Cloudinary ----------
// File tidak lewat API: API hanya memberi signature (README-API.md §14 "Upload gambar"), browser mengunggah langsung.
export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"]
export const IMAGE_MAX_BYTES = 5 * 1024 * 1024

export const mediaService = {
  /**
   * @param {File} file
   * @param {"products"|"portfolios"|"studio"|"landing-pages"} folder
   * @param {{ onProgress?: (percent: number) => void }} [opts]
   * @returns {Promise<string>} secure_url, disimpan sebagai image_url
   */
  async uploadImage(file, folder, { onProgress } = {}) {
    if (!IMAGE_TYPES.includes(file.type)) throw new ApiError(422, "Format gambar harus JPG, PNG, WebP, atau GIF.")
    if (file.size > IMAGE_MAX_BYTES) throw new ApiError(422, "Ukuran gambar maksimal 5 MB.")

    const { data } = await api.post("/admin/media/signature", { folder })
    const form = new FormData()
    form.append("file", file)
    form.append("api_key", data.api_key)
    form.append("signature", data.signature)
    // params dikirim apa adanya; parameter tambahan membuat signature tidak cocok (401 dari Cloudinary)
    Object.entries(data.params).forEach(([k, v]) => form.append(k, v))

    // XHR (bukan fetch) agar progres unggah bisa ditampilkan
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest()
      xhr.open("POST", data.upload_url)
      xhr.upload.onprogress = (e) => e.lengthComputable && onProgress?.(Math.round((e.loaded / e.total) * 100))
      xhr.onerror = () => reject(new ApiError(0, "Gagal terhubung ke Cloudinary. Periksa koneksi internet Anda."))
      xhr.onload = () => {
        let json = {}
        try {
          json = JSON.parse(xhr.responseText)
        } catch {
          // respons bukan JSON
        }
        if (xhr.status >= 200 && xhr.status < 300 && json.secure_url) resolve(json.secure_url)
        else reject(new ApiError(xhr.status, `Upload gagal: ${json.error?.message || `Cloudinary membalas ${xhr.status}`}`))
      }
      xhr.send(form)
    })
  },
}

// ---------- Pengaturan ----------
export const settingService = {
  get: () => api.get("/admin/settings"),
  update: (values) => api.put("/admin/settings", pick(values, SETTING_GROUPS)),
}

// ---------- Sambungan WhatsApp API & Google Translate ----------
// Token rahasia hanya dikirim, tidak pernah dibaca balik. Dikosongkan = tidak diubah.
export const integrationService = {
  get: () => api.get("/admin/integrations"),
  saveWhatsApp: (values) => api.put("/admin/integrations/whatsapp", pick(values, WHATSAPP_FIELDS)),
  disconnectWhatsApp: () => api.delete("/admin/integrations/whatsapp"),
  testWhatsApp: () => api.post("/admin/integrations/whatsapp/test"),
  saveTranslate: (values) => api.put("/admin/integrations/translate", pick(values, ["google_api_key", "enabled"])),
  testTranslate: () => api.post("/admin/integrations/translate/test"),
}

// ---------- Terjemahan situs utama ----------
export const translationService = {
  list: () => api.get("/admin/translations"),
  // Maks. 50 teks per panggilan. force = timpa terjemahan yang sudah ada
  auto: (texts, force = false) => api.post("/admin/translations/auto", { texts, force }),
  save: (source, text) => api.put("/admin/translations", { source, text }),
}

// ---------- Studio (halaman /tentang) ----------
export const studioService = {
  get: () => api.get("/admin/studio"),
  update: (values) => api.put("/admin/studio", pick(values, STUDIO_FIELDS)),
}

// ---------- Planner (Multi-board Kanban) ----------
export const plannerService = {
  boards: () => api.get("/admin/planner/boards"),
  getBoard: (id) => api.get(`/admin/planner/boards/${id}`),
  createBoard: (values) => api.post("/admin/planner/boards", pick(values, PLANNER_BOARD_FIELDS)),
  updateBoard: (id, values) => api.put(`/admin/planner/boards/${id}`, pick(values, PLANNER_BOARD_FIELDS)),
  deleteBoard: (id) => api.delete(`/admin/planner/boards/${id}`),
  createTask: (values) => api.post("/admin/planner/tasks", pick(values, PLANNER_TASK_FIELDS)),
  updateTask: (id, values) => api.put(`/admin/planner/tasks/${id}`, pick(values, PLANNER_TASK_FIELDS)),
  moveTask: (id, { status, position }) => api.patch(`/admin/planner/tasks/${id}/move`, { status, ...(position !== undefined ? { position } : {}) }),
  deleteTask: (id) => api.delete(`/admin/planner/tasks/${id}`),
}

// ---------- Landing Page Builder ----------
// `draft` dikirim sebagai teks JSON (README-API.md §15): middleware Laravel mengubah "" di dalam objek menjadi null.
const toLandingPayload = (values) => ({ ...pick(values, LANDING_FIELDS), ...(values.draft ? { draft: JSON.stringify(values.draft) } : {}) })

export const landingPageService = {
  list: (params) => api.get("/admin/landing-pages", params),
  get: (id) => api.get(`/admin/landing-pages/${id}`),
  create: (values) => api.post("/admin/landing-pages", toLandingPayload(values)),
  update: (id, values) => api.patch(`/admin/landing-pages/${id}`, toLandingPayload(values)),
  publish: (id) => api.post(`/admin/landing-pages/${id}/publish`),
  unpublish: (id) => api.delete(`/admin/landing-pages/${id}/publish`),
  remove: (id) => api.delete(`/admin/landing-pages/${id}`),
}

// ---------- Landing Page Game (Upload ZIP / HTML) ----------
function toGameSiteFormData(values, method) {
  const fd = new FormData()
  if (method) fd.append("_method", method)
  if (values.name !== undefined) fd.append("name", values.name)
  if (values.slug !== undefined && values.slug !== "") fd.append("slug", values.slug)
  if (values.is_published !== undefined) fd.append("is_published", values.is_published ? "1" : "0")
  if (values.archive instanceof File) fd.append("archive", values.archive)
  return fd
}

export const gameSiteService = {
  list: () => api.get("/admin/game-sites"),
  create: (values) => api.post("/admin/game-sites", toGameSiteFormData(values)),
  update: (id, values) =>
    values.archive instanceof File
      ? api.post(`/admin/game-sites/${id}`, toGameSiteFormData(values, "PUT"))
      : api.put(`/admin/game-sites/${id}`, pick(values, ["name", "slug", "is_published"])),
  remove: (id) => api.delete(`/admin/game-sites/${id}`),
}
