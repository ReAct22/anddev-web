// Klien HTTP untuk backend Laravel (api-anddev), Bearer token Laravel Sanctum. Kontrak lengkap ada di README-API.md.
// VITE_API_URL wajib: build produksi memakai .env.production, development memakai .env.local (lihat .env.example).

import { teks } from "@/lib/teks"

export const API_URL = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "")

// Batas waktu request JSON. Unggah file tidak dibatasi (bisa sampai 20 MB).
const TIMEOUT_MS = 30_000

const TOKEN_KEY = "anddev_token"
export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (t) => localStorage.setItem(TOKEN_KEY, t),
  clear: () => localStorage.removeItem(TOKEN_KEY),
}

export class ApiError extends Error {
  constructor(status, message, errors = {}) {
    super(message)
    this.status = status
    this.errors = errors || {} // { field: ["pesan"] } dari validasi Laravel (422)
  }
}

function toQuery(params = {}) {
  const q = new URLSearchParams()
  Object.entries(params || {}).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "") q.append(k, v)
  })
  const s = q.toString()
  return s ? `?${s}` : ""
}

function statusMessage(res, data) {
  if (res.status === 429) {
    const s = Number(res.headers.get("Retry-After"))
    return s > 0 ? `Terlalu banyak permintaan. Coba lagi dalam ${s} detik.` : teks("Terlalu banyak permintaan. Coba lagi sebentar lagi.")
  }
  // 5xx: pesan Laravel ("Server Error") atau halaman HTML dari proxy, jangan ditampilkan mentah
  if (res.status >= 500) return teks("Server sedang bermasalah. Coba lagi beberapa saat lagi.")
  return data.message || `Terjadi kesalahan (${res.status}).`
}

export async function request(path, { method = "GET", body, params, auth = true, signal, keepalive = false } = {}) {
  if (!API_URL) throw new ApiError(0, "VITE_API_URL belum diisi. Buat file .env.local (contoh di .env.example), lalu jalankan ulang npm run dev.")
  const headers = { Accept: "application/json" }
  const isForm = body instanceof FormData
  if (body && !isForm) headers["Content-Type"] = "application/json"
  const token = auth ? tokenStore.get() : null
  if (token) headers.Authorization = `Bearer ${token}`

  const signals = [signal, isForm ? null : AbortSignal.timeout(TIMEOUT_MS)].filter(Boolean)
  let res
  try {
    res = await fetch(`${API_URL}${path}${toQuery(params)}`, {
      method,
      headers,
      body: body ? (isForm ? body : JSON.stringify(body)) : undefined,
      signal: signals.length > 1 ? AbortSignal.any(signals) : signals[0],
      keepalive,
    })
  } catch (e) {
    if (signal?.aborted) throw e
    if (e?.name === "TimeoutError") throw new ApiError(0, teks("Server terlalu lama merespons. Coba lagi."))
    throw new ApiError(0, teks("Tidak dapat terhubung ke server. Periksa koneksi internet Anda."))
  }

  if (res.status === 204) return null
  const isJson = (res.headers.get("Content-Type") || "").includes("json")
  const data = isJson ? await res.json().catch(() => ({})) : {}

  if (!res.ok) {
    // Hanya keluarkan sesi bila request ini memang membawa token
    if (res.status === 401 && token) {
      tokenStore.clear()
      window.dispatchEvent(new Event("auth:unauthorized"))
    }
    // Hak akses mungkin baru diubah admin: muat ulang data user supaya menunya ikut menyesuaikan
    if (res.status === 403 && token && !path.startsWith("/auth/")) window.dispatchEvent(new Event("auth:forbidden"))
    throw new ApiError(res.status, statusMessage(res, data), data.errors)
  }
  if (!isJson) throw new ApiError(res.status, "Respons server tidak valid. Periksa VITE_API_URL.")
  return data
}

export const api = {
  get: (path, params, opts) => request(path, { ...opts, params }),
  post: (path, body, opts) => request(path, { ...opts, method: "POST", body }),
  put: (path, body, opts) => request(path, { ...opts, method: "PUT", body }),
  patch: (path, body, opts) => request(path, { ...opts, method: "PATCH", body }),
  delete: (path, opts) => request(path, { ...opts, method: "DELETE" }),
}

/** Ambil hanya kunci tertentu dari objek (payload sesuai kontrak, tanpa id/timestamp/relasi). */
export const pick = (obj, keys) => Object.fromEntries(keys.filter((k) => obj[k] !== undefined).map((k) => [k, obj[k]]))
