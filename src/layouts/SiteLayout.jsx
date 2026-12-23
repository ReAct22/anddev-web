import { useEffect } from "react"
import { Outlet, ScrollRestoration, useLocation } from "react-router"
import { m, useReducedMotion } from "motion/react"
import { Footer, Navbar, WhatsAppFab } from "@/components/site/chrome"
import { muatKamus, useBahasa } from "@/lib/bahasa"

// Gulir ke elemen #hash setelah halaman (yang dimuat lazy) tampil
function useHashScroll() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (!hash) return
    let tries = 0
    const t = setInterval(() => {
      const el = document.getElementById(decodeURIComponent(hash.slice(1)))
      if (el || ++tries > 20) {
        clearInterval(t)
        el?.scrollIntoView({ behavior: "smooth", block: "start" })
      }
    }, 50)
    return () => clearInterval(t)
  }, [pathname, hash])
}

export default function SiteLayout() {
  const { pathname } = useLocation()
  const reduce = useReducedMotion()
  const { bahasa } = useBahasa()
  useHashScroll()
  useEffect(() => {
    muatKamus()
  }, [])
  useEffect(() => {
    document.documentElement.lang = bahasa
    return () => {
      document.documentElement.lang = "id" // admin, portal, dan landing page tetap berbahasa Indonesia
    }
  }, [bahasa])
  return (
    // Kelas "site" memberi ukuran sentuh 44px ke tombol dan input (index.css)
    <div className="site">
      <Navbar />
      {/* Transisi halaman (Motion): fade + geser sedikit setiap pindah rute */}
      <m.main
        id="main"
        key={pathname}
        initial={reduce ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      >
        <Outlet />
      </m.main>
      <Footer />
      <WhatsAppFab />
      <ScrollRestoration />
    </div>
  )
}
