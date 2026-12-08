/* eslint-disable react-refresh/only-export-components */
// Navbar, footer, tombol WhatsApp melayang, tombol tema, dan progress bar scroll.
import { useEffect, useState } from "react"
import { Link, NavLink } from "react-router"
import { useTheme } from "next-themes"
import { m, useScroll, useSpring } from "motion/react"
import { Menu, Moon, Sun, Mail, Clock, CalendarCheck } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger, SheetClose } from "@/components/ui/sheet"
import { Logo, WhatsAppIcon } from "@/components/brand"
import { SITE, konsultasiLink, waLink } from "@/config/site"
import { PUBLISHED_POSTS } from "@/data/content"
import { SERVICES } from "@/data/services"
import { Text, filled } from "./primitives"
import { cn } from "@/lib/utils"

export const NAV = [
  { to: "/proyek", label: "Game" },
  { to: "/produk", label: "Rilis & Aset" },
  { to: "/tentang", label: "Studio" },
  ...(PUBLISHED_POSTS.length ? [{ to: "/blog", label: "Devlog" }] : []),
  { to: "/kontak", label: "Kontak" },
]

export function ThemeToggle({ className }) {
  const { resolvedTheme, setTheme } = useTheme()
  const dark = resolvedTheme === "dark"
  return (
    <Button
      variant="ghost"
      size="icon"
      className={className}
      onClick={() => setTheme(dark ? "light" : "dark")}
      aria-label={dark ? "Ganti ke mode terang" : "Ganti ke mode gelap"}
    >
      <Sun className="hidden size-4 dark:block" />
      <Moon className="size-4 dark:hidden" />
    </Button>
  )
}

export function WaButton({ text, children = "Chat WhatsApp", className, size = "lg", ...props }) {
  return (
    <Button asChild size={size} className={cn("bg-whatsapp text-white hover:bg-whatsapp/90", className)} {...props}>
      <a href={waLink(text)} target="_blank" rel="noopener noreferrer">
        <WhatsAppIcon />
        {children}
      </a>
    </Button>
  )
}

export function KonsultasiButton({ children = "Diskusi Proyek", className, size = "lg", variant = "default", ...props }) {
  return (
    <Button asChild size={size} variant={variant} className={className} {...props}>
      <a href={konsultasiLink()} target="_blank" rel="noopener noreferrer">
        <CalendarCheck />
        {children}
      </a>
    </Button>
  )
}

export function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8)
    on()
    window.addEventListener("scroll", on, { passive: true })
    return () => window.removeEventListener("scroll", on)
  }, [])

  const linkCls = ({ isActive }) =>
    cn("rounded-md px-3 py-2 text-sm font-medium transition-colors hover:text-foreground", isActive ? "text-foreground" : "text-muted-foreground")

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-40 border-b transition-colors",
        scrolled ? "border-border bg-background/80 backdrop-blur-lg" : "border-transparent",
      )}
    >
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:rounded focus:bg-background focus:px-3 focus:py-2">
        Lewati ke konten
      </a>
      <nav className="container-page flex h-16 items-center justify-between gap-4" aria-label="Utama">
        <Link to="/" aria-label="AndDev, ke beranda">
          <Logo />
        </Link>
        <div className="hidden items-center gap-1 md:flex">
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} className={linkCls}>
              {n.label}
            </NavLink>
          ))}
        </div>
        <div className="flex items-center gap-1">
          <ThemeToggle />
          <Button asChild size="default" className="hidden sm:inline-flex">
            <Link to="/proyek">Mainkan Game</Link>
          </Button>
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden" aria-label="Buka menu">
                <Menu className="size-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-72">
              <SheetHeader>
                <SheetTitle asChild>
                  <span>
                    <Logo />
                  </span>
                </SheetTitle>
              </SheetHeader>
              <div className="flex flex-col gap-1 px-4">
                {NAV.map((n) => (
                  <SheetClose asChild key={n.to}>
                    <NavLink to={n.to} className={({ isActive }) => cn(linkCls({ isActive }), "text-base")}>
                      {n.label}
                    </NavLink>
                  </SheetClose>
                ))}
                <KonsultasiButton className="mt-4 w-full" />
                <WaButton className="w-full" />
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </nav>
    </header>
  )
}

const SOCIAL_LABEL = { linkedin: "LinkedIn", github: "GitHub", instagram: "Instagram", upwork: "Upwork", fastwork: "Fastwork", sribulancer: "Sribulancer", tiktok: "TikTok" }

export function Footer() {
  const socials = Object.entries(SITE.socials).filter(([, url]) => url)
  return (
    <footer className="mt-24 border-t">
      <div className="container-page grid gap-10 py-12 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-3 max-w-xs text-sm text-muted-foreground">
            Indie game studio oleh {SITE.owner}. Mengembangkan game orisinal untuk PC, Mobile & Web, serta layanan game development custom.
          </p>
        </div>
        <div>
          <h2 className="text-sm font-semibold">Layanan</h2>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            {SERVICES.map((s) => (
              <li key={s.id}>
                <Link className="hover:text-foreground" to={`/layanan#${s.id}`}>
                  {s.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-semibold">Halaman</h2>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            {NAV.map((n) => (
              <li key={n.to}>
                <Link className="hover:text-foreground" to={n.to}>
                  {n.label}
                </Link>
              </li>
            ))}
            <li>
              <Link className="hover:text-foreground" to="/layanan#faq">
                FAQ
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-semibold">Kontak</h2>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li>
              <a className="inline-flex items-center gap-2 hover:text-foreground" href={waLink()} target="_blank" rel="noopener noreferrer">
                <WhatsAppIcon /> WhatsApp
              </a>
            </li>
            <li>
              <a className="inline-flex items-center gap-2 hover:text-foreground" href={`mailto:${SITE.email}`}>
                <Mail className="size-4" /> {SITE.email}
              </a>
            </li>
            {filled(SITE.responseHours) && (
              <li className="flex items-start gap-2">
                <Clock className="mt-0.5 size-4 shrink-0" /> <Text>{SITE.responseHours}</Text>
              </li>
            )}
          </ul>
          {socials.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-3 text-sm text-muted-foreground">
              {socials.map(([k, url]) => (
                <li key={k}>
                  <a className="hover:text-foreground" href={url} target="_blank" rel="noopener noreferrer me">
                    {SOCIAL_LABEL[k]}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      <div className="border-t">
        <div className="container-page flex flex-col justify-between gap-2 py-6 text-xs text-muted-foreground sm:flex-row">
          <span>
            © {new Date().getFullYear()} {SITE.name} · {SITE.owner}
          </span>
          <span>Dibuat dengan React, Tailwind, dan shadcn/ui.</span>
        </div>
      </div>
    </footer>
  )
}

export function WhatsAppFab() {
  return (
    <m.a
      href={waLink()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat WhatsApp"
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ delay: 1, type: "spring", stiffness: 260, damping: 18 }}
      whileHover={{ scale: 1.08 }}
      className="fixed right-5 bottom-5 z-40 grid size-14 place-items-center rounded-full bg-whatsapp text-white shadow-lg shadow-black/20 focus-visible:ring-4 focus-visible:ring-whatsapp/40 focus-visible:outline-none"
    >
      <WhatsAppIcon className="size-7" />
    </m.a>
  )
}

export function ScrollProgress() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 200, damping: 30, restDelta: 0.001 })
  return (
    <m.div
      aria-hidden
      style={{ scaleX }}
      className="fixed inset-x-0 top-0 z-50 h-0.5 origin-left bg-[linear-gradient(90deg,var(--brand),oklch(0.715_0.143_215))]"
    />
  )
}
