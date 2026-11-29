// Klien HTTP untuk backend Laravel. Kontrak lengkap ada di README-BACKEND.md.
//
// - VITE_API_URL kosong  -> semua service memakai data mock (localStorage), tanpa backend.
// - VITE_API_URL terisi  -> request sungguhan dengan Bearer token (Laravel Sanctum).
// - VITE_USE_MOCK=true    -> paksa mock walau VITE_API_URL terisi.

const env = import.meta.env
export const API_URL = (env.VITE_API_URL || "").replace(/\/$/, "")
export const USE_MOCK = !API_URL || env.VITE_USE_MOCK === "true"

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
    this.errors = errors // { field: ["pesan"] } dari validasi Laravel (422)
  }
}

function toQuery(params = {}) {
  const q = new URLSearchParams()
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "") q.append(k, v)
  })
  const s = q.toString()
  return s ? `?${s}` : ""
}

export async function request(path, { method = "GET", body, params, auth = true, signal } = {}) {
  const headers = { Accept: "application/json" }
  const isForm = body instanceof FormData
  if (body && !isForm) headers["Content-Type"] = "application/json"
  const token = tokenStore.get()
  if (auth && token) headers.Authorization = `Bearer ${token}`

  let res
  try {
    res = await fetch(`${API_URL}${path}${toQuery(params)}`, {
      method,
      headers,
      body: body ? (isForm ? body : JSON.stringify(body)) : undefined,
      signal,
    })
  } catch {
    throw new ApiError(0, "Tidak dapat terhubung ke server. Periksa koneksi internet Anda.")
  }

  if (res.status === 204) return null
  const data = await res.json().catch(() => ({}))

  if (!res.ok) {
    if (res.status === 401) {
      tokenStore.clear()
      window.dispatchEvent(new Event("auth:unauthorized"))
    }
    throw new ApiError(res.status, data.message || `Terjadi kesalahan (${res.status})`, data.errors)
  }
  return data
}

export const api = {
  get: (path, params, opts) => request(path, { ...opts, params }),
  post: (path, body, opts) => request(path, { ...opts, method: "POST", body }),
  put: (path, body, opts) => request(path, { ...opts, method: "PUT", body }),
  patch: (path, body, opts) => request(path, { ...opts, method: "PATCH", body }),
  delete: (path, opts) => request(path, { ...opts, method: "DELETE" }),
}
