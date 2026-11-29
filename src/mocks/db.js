// Penyimpanan mock di localStorage. Meniru respons Laravel API Resource:
// list -> { data: [...], meta: { current_page, last_page, per_page, total } }
// item -> { data: {...} }
import { ApiError } from "@/lib/api"
import { SEED } from "./seed"

const PREFIX = "anddev_mock_"
const delay = (ms = 250) => new Promise((r) => setTimeout(r, ms))

function load(name) {
  const raw = localStorage.getItem(PREFIX + name)
  if (raw) return JSON.parse(raw)
  const seed = structuredClone(SEED[name] ?? [])
  localStorage.setItem(PREFIX + name, JSON.stringify(seed))
  return seed
}
function save(name, rows) {
  localStorage.setItem(PREFIX + name, JSON.stringify(rows))
}
export const now = () => new Date().toISOString()
const nextId = (rows) => rows.reduce((m, r) => Math.max(m, Number(r.id) || 0), 0) + 1

export function resetMock() {
  Object.keys(localStorage)
    .filter((k) => k.startsWith(PREFIX))
    .forEach((k) => localStorage.removeItem(k))
}

export function notFound() {
  throw new ApiError(404, "Data tidak ditemukan.")
}

export function collection(name, { searchFields = ["name"], decorate = (r) => r } = {}) {
  return {
    all: () => load(name),
    write: (rows) => save(name, rows),

    async list({ search = "", status = "", page = 1, per_page = 10, sort = "-created_at", ...filters } = {}) {
      await delay()
      let rows = load(name)
      const s = search.trim().toLowerCase()
      if (s) rows = rows.filter((r) => searchFields.some((f) => String(r[f] ?? "").toLowerCase().includes(s)))
      if (status) rows = rows.filter((r) => r.status === status)
      Object.entries(filters).forEach(([k, v]) => {
        if (v !== "" && v !== undefined) rows = rows.filter((r) => String(r[k]) === String(v))
      })
      const desc = sort.startsWith("-")
      const key = sort.replace(/^-/, "")
      rows = [...rows].sort((a, b) => (a[key] > b[key] ? 1 : -1) * (desc ? -1 : 1))
      const total = rows.length
      const per = Number(per_page)
      const last_page = Math.max(1, Math.ceil(total / per))
      const current_page = Math.min(Number(page), last_page)
      const data = rows.slice((current_page - 1) * per, current_page * per).map(decorate)
      return { data, meta: { current_page, last_page, per_page: per, total } }
    },

    async get(id) {
      await delay(150)
      const row = load(name).find((r) => String(r.id) === String(id))
      if (!row) notFound()
      return { data: decorate(row) }
    },

    async create(payload) {
      await delay()
      const rows = load(name)
      const row = { ...payload, id: nextId(rows), created_at: now(), updated_at: now() }
      save(name, [row, ...rows])
      return { data: decorate(row) }
    },

    async update(id, payload) {
      await delay()
      const rows = load(name)
      const i = rows.findIndex((r) => String(r.id) === String(id))
      if (i < 0) notFound()
      rows[i] = { ...rows[i], ...payload, id: rows[i].id, updated_at: now() }
      save(name, rows)
      return { data: decorate(rows[i]) }
    },

    async remove(id) {
      await delay()
      save(name, load(name).filter((r) => String(r.id) !== String(id)))
      return null
    },
  }
}
