/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useState } from "react"
import { Navigate, useLocation } from "react-router"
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

  // Muat ulang data user (tombol "Coba lagi", atau setelah profil diubah di Pengaturan)
  const refresh = useCallback(() => (tokenStore.get() ? loadUser() : Promise.resolve()), [loadUser])

  useEffect(() => {
    if (tokenStore.get()) loadUser()
  }, [loadUser])

  useEffect(() => {
    const onUnauthorized = () => setUser(null)
    window.addEventListener("auth:unauthorized", onUnauthorized)
    return () => window.removeEventListener("auth:unauthorized", onUnauthorized)
  }, [])

  const value = {
    user,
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
