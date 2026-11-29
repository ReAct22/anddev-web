import { Outlet } from "react-router"
import { AuthProvider } from "@/lib/auth"

// Akar semua rute /admin: auth hanya dimuat di sini, bukan di bundle website publik.
export default function AdminRoot() {
  return (
    <AuthProvider>
      <Outlet />
    </AuthProvider>
  )
}
