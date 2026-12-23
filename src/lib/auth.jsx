/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useState } from "react"
import { Link, Navigate, useLocation } from "react-router"
import { authService } from "@/services"
import { tokenStore } from "@/lib/api"

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [ready, setReady] = useState(!tokenStore.get())
  // Gagal memuat sesi karena jaringan/server (bukan 401): token tetap disimpan, tampilkan tombol coba lagi
  const [bootError, setBootError] = useState(null)

  const loadUser = useCallback(
    () =>
      authService
        .me()
        .then((r) => {
          setUser(r.data)
          setBootError(null)
        })
        .catch((e) => {
          if (e.status === 401) tokenStore.clear()
          else setBootError(e)
        })
        .finally(() => setReady(true)),
    [],
  )

  // Muat ulang data user (tombol "Coba lagi", setelah profil diubah, atau setelah server menolak akses)
  const refresh = useCallback(() => (tokenStore.get() ? loadUser() : Promise.resolve()), [loadUser])

  useEffect(() => {
    if (tokenStore.get()) loadUser()
  }, [loadUser])

  useEffect(() => {
    const onUnauthorized = () => setUser(null)
    window.addEventListener("auth:unauthorized", onUnauthorized)
    return () => window.removeEventListener("auth:unauthorized", onUnauthorized)
  }, [])

  useEffect(() => {
    window.addEventListener("auth:forbidden", refresh)
    return () => window.removeEventListener("auth:forbidden", refresh)
  }, [refresh])

  const value = {
    user,
    // Hanya untuk tampilan. Server tetap memeriksa hak akses di setiap permintaan.
    can: (module) => user?.role === "admin" || !!user?.permissions?.includes(module),
    ready,
    bootError,
    refresh,
    async login(credentials) {
      const res = await authService.login(credentials)
      setUser(res.user)
      return res.user
    },
    async logout() {
      await authService.logout()
      setUser(null)
    },
  }
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)

/** Halaman satu modul (`module`) atau khusus admin (`admin`) */
export function RequireAccess({ module, admin, children }) {
  const { user, can } = useAuth()
  if (admin ? user.role === "admin" : can(module)) return children
  return (
    <div className="grid min-h-[60svh] place-items-center p-4 text-center">
      <div>
        <h1 className="font-heading text-xl font-bold">Anda tidak punya akses ke bagian ini</h1>
        <p className="mt-2 text-sm text-muted-foreground">Minta admin membukakan aksesnya bila Anda membutuhkannya.</p>
        <Link to="/admin" className="mt-4 inline-block text-sm underline underline-offset-4">
          Kembali ke Dashboard
        </Link>
      </div>
    </div>
  )
}

export function RequireAuth({ children }) {
  const { user, ready, bootError, refresh } = useAuth()
  const location = useLocation()
  if (!ready) return <div className="grid min-h-svh place-items-center text-sm text-muted-foreground">Memuat…</div>
  if (!user && bootError)
    return (
      <div className="grid min-h-svh place-items-center p-4 text-center text-sm">
        <div>
          <p className="text-destructive">{bootError.message}</p>
          <button className="mt-3 rounded-md border px-3 py-1.5 hover:bg-muted" onClick={refresh}>
            Coba lagi
          </button>
        </div>
      </div>
    )
  if (!user) return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />
  return children
}
