// Semua akses data lewat sini. Setiap fungsi punya dua jalur: API sungguhan dan mock.
// Path endpoint & payload di bawah = kontrak di README-API.md. Ubah di dua tempat bila mengganti.
import { api, USE_MOCK, ApiError, tokenStore, pick } from "@/lib/api"
import { collection, now, notFound } from "@/mocks/db"

const wait = (ms = 300) => new Promise((r) => setTimeout(r, ms))
const randomToken = () => Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 10)

// ---------- Mock collections ----------
const mClients = collection("clients", { searchFields: ["name", "company", "email", "phone"] })
const withClient = (p) => {
  const c = mClients.all().find((x) => x.id === Number(p.client_id))
  return { ...p, client: c ? { id: c.id, name: c.name, company: c.company } : null }
}
const mProjects = collection("projects", { searchFields: ["title", "description"], decorate: withClient })
const mInquiries = collection("inquiries", { searchFields: ["name", "contact", "message"] })
const invoiceTotal = (inv) => (inv.items || []).reduce((s, i) => s + Number(i.qty || 0) * Number(i.price || 0), 0)
const mInvoices = collection("invoices", {
  searchFields: ["number", "notes"],
  decorate: (inv) => ({ ...withClient(inv), total: invoiceTotal(inv) }),
})
const mSettings = collection("settings")

// Field yang boleh dikirim per resource (id, timestamp, relasi, total, number, portal_token diatur server)
const INQUIRY_FIELDS = ["name", "contact", "service", "package", "message", "channel", "company_website"]
const CLIENT_FIELDS = ["name", "company", "email", "phone", "service", "source", "website", "status", "notes"]
const PROJECT_FIELDS = ["title", "client_id", "service", "status", "progress", "start_date", "due_date", "budget", "url", "url_visible", "description", "milestones"]
const INVOICE_FIELDS = ["client_id", "project_id", "issue_date", "due_date", "status", "notes", "items"]
const SETTING_GROUPS = ["profile", "business", "invoice", "notifications"]
const mUsers = collection("users")

// ---------- Auth (Laravel Sanctum token) ----------
export const authService = {
  async login({ email, password }) {
    if (USE_MOCK) {
      await wait()
      if (!email || !password) throw new ApiError(422, "Email dan kata sandi wajib diisi.", {})
      const user = { ...mUsers.all()[0], email }
      tokenStore.set("mock-token")
      return { token: "mock-token", user }
    }
    const res = await api.post("/auth/login", { email, password, device_name: "web" }, { auth: false })
    tokenStore.set(res.token)
    return res
  },
  async me() {
    if (USE_MOCK) {
      await wait(100)
      if (!tokenStore.get()) throw new ApiError(401, "Unauthenticated.")
      return { data: mUsers.all()[0] }
    }
    return api.get("/auth/me")
  },
  async logout() {
    try {
      if (!USE_MOCK) await api.post("/auth/logout")
    } finally {
      tokenStore.clear()
    }
  },
}

// ---------- Publik: form kontak website ----------
export const publicService = {
  // keepalive: request tetap terkirim walau pengunjung langsung pindah ke WhatsApp/email
  async submitInquiry(values) {
    const payload = pick(values, INQUIRY_FIELDS)
    if (USE_MOCK) return mInquiries.create({ ...payload, source: "website", status: "new" })
    return api.post("/public/inquiries", payload, { auth: false, keepalive: true })
  },
  // Halaman portal klien: progres proyek tanpa login, via token unik
  async portal(token) {
    if (USE_MOCK) {
      await wait()
      const p = mProjects.all().find((x) => x.portal_token === token)
      if (!p) notFound()
      const full = withClient(p)
      const invoices = mInvoices.all().filter((i) => i.project_id === p.id && i.status !== "draft")
      return {
        data: {
          title: full.title,
          client_name: full.client?.name ?? "",
          status: full.status,
          progress: full.progress,
          start_date: full.start_date,
          due_date: full.due_date,
          description: full.description,
          url: full.url_visible ? full.url : null,
          milestones: full.milestones || [],
          files: (full.files || []).filter((f) => f.visible_to_client),
          invoices: invoices.map((i) => ({ number: i.number, status: i.status, due_date: i.due_date, total: invoiceTotal(i) })),
          updated_at: full.updated_at,
        },
      }
    }
    return api.get(`/public/portal/${token}`, null, { auth: false })
  },
}

// ---------- Dashboard ----------
export const dashboardService = {
  async stats() {
    if (USE_MOCK) {
      await wait()
      const inq = mInquiries.all()
      const prj = mProjects.all()
      const months = [...Array(6)].map((_, i) => {
        const dt = new Date()
        dt.setDate(1)
        dt.setMonth(dt.getMonth() - (5 - i))
        // Pakai bulan lokal, bukan UTC (toISOString menggeser tanggal 1 ke bulan sebelumnya di WIB)
        const ym = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`
        const key = ym(dt)
        const real = inq.filter((x) => ym(new Date(x.created_at)) === key).length
        return { month: key, inquiries: real + [3, 5, 4, 7, 6, 0][i] }
      })
      return {
        data: {
          inquiries_new: inq.filter((x) => x.status === "new").length,
          projects_active: prj.filter((p) => ["planning", "in_progress", "review"].includes(p.status)).length,
          projects_completed: prj.filter((p) => p.status === "completed").length,
          clients_total: mClients.all().length,
          invoices_unpaid: mInvoices.all().filter((i) => ["sent", "overdue"].includes(i.status)).length,
          inquiries_per_month: months,
          recent_inquiries: [...inq].sort((a, b) => (a.created_at < b.created_at ? 1 : -1)).slice(0, 5),
          recent_activity: [],
        },
      }
    }
    return api.get("/admin/dashboard")
  },
}

// ---------- Inquiry ----------
export const inquiryService = {
  list: (params) => (USE_MOCK ? mInquiries.list(params) : api.get("/admin/inquiries", params)),
  get: (id) => (USE_MOCK ? mInquiries.get(id) : api.get(`/admin/inquiries/${id}`)),
  update: (id, payload) => (USE_MOCK ? mInquiries.update(id, payload) : api.patch(`/admin/inquiries/${id}`, pick(payload, ["status"]))),
  remove: (id) => (USE_MOCK ? mInquiries.remove(id) : api.delete(`/admin/inquiries/${id}`)),
  // Ubah inquiry jadi klien baru; backend mengisi client_id dan status=converted
  async convert(id) {
    if (!USE_MOCK) return api.post(`/admin/inquiries/${id}/convert`)
    const { data: inq } = await mInquiries.get(id)
    const isEmail = inq.contact.includes("@")
    const { data: client } = await mClients.create({
      name: inq.name,
      company: "",
      email: isEmail ? inq.contact : "",
      phone: isEmail ? "" : inq.contact,
      service: inq.service,
      source: "website",
      website: "",
      status: "lead",
      notes: inq.message,
    })
    await mInquiries.update(id, { status: "converted", client_id: client.id })
    return { data: client }
  },
}

// ---------- Klien ----------
export const clientService = {
  list: (params) => (USE_MOCK ? mClients.list(params) : api.get("/admin/clients", params)),
  get: (id) => (USE_MOCK ? mClients.get(id) : api.get(`/admin/clients/${id}`)),
  create: (values) => {
    const payload = pick(values, CLIENT_FIELDS)
    return USE_MOCK ? mClients.create(payload) : api.post("/admin/clients", payload)
  },
  update: (id, values) => {
    const payload = pick(values, CLIENT_FIELDS)
    return USE_MOCK ? mClients.update(id, payload) : api.put(`/admin/clients/${id}`, payload)
  },
  remove: (id) => (USE_MOCK ? mClients.remove(id) : api.delete(`/admin/clients/${id}`)),
  // Daftar ringkas untuk dropdown
  async options() {
    if (!USE_MOCK) return api.get("/admin/clients", { per_page: 100, fields: "id,name,company" })
    await wait(100)
    return { data: mClients.all().map(({ id, name, company }) => ({ id, name, company })) }
  },
}

// ---------- Proyek ----------
export const projectService = {
  list: (params) => (USE_MOCK ? mProjects.list(params) : api.get("/admin/projects", params)),
  get: (id) => (USE_MOCK ? mProjects.get(id) : api.get(`/admin/projects/${id}`)),
  create: (values) => {
    const payload = pick(values, PROJECT_FIELDS)
    return USE_MOCK ? mProjects.create({ files: [], milestones: [], portal_token: randomToken(), ...payload }) : api.post("/admin/projects", payload)
  },
  // Update parsial: kirim hanya field yang berubah, mis. { milestones: [...] }
  update: (id, values) => {
    const payload = pick(values, PROJECT_FIELDS)
    return USE_MOCK ? mProjects.update(id, payload) : api.put(`/admin/projects/${id}`, payload)
  },
  remove: (id) => (USE_MOCK ? mProjects.remove(id) : api.delete(`/admin/projects/${id}`)),

  async uploadFile(id, file, { visible_to_client = false } = {}) {
    if (!USE_MOCK) {
      const fd = new FormData()
      fd.append("file", file)
      fd.append("visible_to_client", visible_to_client ? "1" : "0")
      return api.post(`/admin/projects/${id}/files`, fd)
    }
    const { data: p } = await mProjects.get(id)
    const entry = {
      id: Date.now(),
      name: file.name,
      size: file.size,
      mime: file.type || "application/octet-stream",
      url: "#", // mock: file tidak benar-benar diunggah
      visible_to_client,
      created_at: now(),
    }
    await mProjects.update(id, { files: [entry, ...(p.files || [])] })
    return { data: entry }
  },
  async updateFile(id, fileId, payload) {
    if (!USE_MOCK) return api.patch(`/admin/projects/${id}/files/${fileId}`, pick(payload, ["visible_to_client"]))
    const { data: p } = await mProjects.get(id)
    const files = p.files.map((f) => (f.id === fileId ? { ...f, ...payload } : f))
    await mProjects.update(id, { files })
    return { data: files.find((f) => f.id === fileId) }
  },
  async deleteFile(id, fileId) {
    if (!USE_MOCK) return api.delete(`/admin/projects/${id}/files/${fileId}`)
    const { data: p } = await mProjects.get(id)
    await mProjects.update(id, { files: p.files.filter((f) => f.id !== fileId) })
    return null
  },
  async regeneratePortal(id) {
    if (!USE_MOCK) return api.post(`/admin/projects/${id}/portal-token`)
    return mProjects.update(id, { portal_token: randomToken() })
  },
}

// ---------- Invoice ----------
export const invoiceService = {
  list: (params) => (USE_MOCK ? mInvoices.list(params) : api.get("/admin/invoices", params)),
  get: (id) => (USE_MOCK ? mInvoices.get(id) : api.get(`/admin/invoices/${id}`)),
  async create(values) {
    const payload = pick(values, INVOICE_FIELDS)
    if (!USE_MOCK) return api.post("/admin/invoices", payload)
    const count = mInvoices.all().length + 1
    const number = `INV-${new Date().getFullYear()}-${String(count).padStart(4, "0")}`
    return mInvoices.create({ number, ...payload })
  },
  update: (id, values) => {
    const payload = pick(values, INVOICE_FIELDS)
    return USE_MOCK ? mInvoices.update(id, payload) : api.put(`/admin/invoices/${id}`, payload)
  },
  remove: (id) => (USE_MOCK ? mInvoices.remove(id) : api.delete(`/admin/invoices/${id}`)),
}

// ---------- Pengaturan ----------
export const settingService = {
  async get() {
    if (!USE_MOCK) return api.get("/admin/settings")
    return mSettings.get(1)
  },
  async update(values) {
    const payload = pick(values, SETTING_GROUPS)
    if (!USE_MOCK) return api.put("/admin/settings", payload)
    return mSettings.update(1, payload)
  },
}
