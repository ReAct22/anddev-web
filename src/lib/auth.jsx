/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useState } from "react"
import { Navigate, useLocation } from "react-router"
import { authService } from "@/services"
import { tokenStore } from "@/lib/api"

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [ready, setReady] = useState(!tokenStore.get())

  useEffect(() => {
    if (!tokenStore.get()) return
    authService
      .me()
      .then((r) => setUser(r.data))
      .catch(() => tokenStore.clear())
      .finally(() => setReady(true))
  }, [])

  useEffect(() => {
    const onUnauthorized = () => setUser(null)
    window.addEventListener("auth:unauthorized", onUnauthorized)
    return () => window.removeEventListener("auth:unauthorized", onUnauthorized)
  }, [])

  const value = {
    user,
    ready,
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
  const { user, ready } = useAuth()
  const location = useLocation()
  if (!ready) return <div className="grid min-h-svh place-items-center text-sm text-muted-foreground">Memuat…</div>
  if (!user) return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />
  return children
}
