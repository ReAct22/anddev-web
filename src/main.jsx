import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { RouterProvider } from "react-router"
import { ThemeProvider } from "next-themes"
import { LazyMotion, domAnimation } from "motion/react"
import { Toaster } from "@/components/ui/sonner"
import { router } from "./router"
import { initAnalytics } from "@/lib/analytics"
import { reloadForNewVersion } from "@/components/route-error"
import "./index.css"

initAnalytics()

// Vite memicu event ini bila chunk/CSS gagal dimuat (biasanya setelah deploy baru): muat ulang sekali
window.addEventListener("vite:preloadError", (e) => {
  if (reloadForNewVersion()) e.preventDefault()
})

// Meta statis dari HTML hasil prerender diganti komponen <Seo> agar tidak dobel
document.querySelectorAll("[data-seo]").forEach((el) => el.remove())

// Sisa mode demo lama (sudah dihapus): bersihkan data mock & token palsu di browser admin
Object.keys(localStorage)
  .filter((k) => k.startsWith("anddev_mock_"))
  .forEach((k) => localStorage.removeItem(k))
if (localStorage.getItem("anddev_token") === "mock-token") localStorage.removeItem("anddev_token")


createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      {/* Fitur Motion dimuat sinkron: versi async membuat whileInView tidak terpasang pada elemen yang sudah ter-render */}
      <LazyMotion features={domAnimation}>
        <RouterProvider router={router} />
      </LazyMotion>
      <Toaster richColors position="top-right" />
    </ThemeProvider>
  </StrictMode>,
)
