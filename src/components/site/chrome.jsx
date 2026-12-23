/* eslint-disable react-refresh/only-export-components */
// Navbar, footer, tombol WhatsApp melayang, dan tombol tema.
import { Link, NavLink } from "react-router"
import { useTheme } from "next-themes"
import { CalendarCheck, Menu, Moon, Sun } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger, SheetClose } from "@/components/ui/sheet"
import { Logo, WhatsAppIcon } from "@/components/brand"
import { BOOKING_AKTIF, SITE, konsultasiLink, waLink } from "@/config/site"
import { PUBLISHED_POSTS } from "@/data/content"
import { Text, filled } from "./primitives"
import { cn } from "@/lib/utils"
import { gantiBahasa, useBahasa, useT } from "@/lib/bahasa"
import { teks } from "@/lib/teks"

export const NAV = [
  { to: "/proyek", label: teks("Game") },
  { to: "/layanan", label: teks("Layanan") },
  { to: "/tentang", label: teks("Studio") },
  ...(PUBLISHED_POSTS.length ? [{ to: "/blog", label: teks("Devlog") }] : []),
  { to: "/kontak", label: teks("Kontak") },
]

export function ThemeToggle({ className }) {
  const t = useT()
  const { resolvedTheme, setTheme } = useTheme()
  const dark = resolvedTheme === "dark"
  return (
    <Button
      variant="ghost"
      size="icon"
      className={className}
      onClick={() => setTheme(dark ? "light" : "dark")}
      aria-label={dark ? t("Ganti ke mode terang") : t("Ganti ke mode gelap")}
    >
      <Sun className="hidden size-4 dark:block" />
      <Moon className="size-4 dark:hidden" />
    </Button>
  )
}

/** Hanya tampil bila terjemahan sudah diaktifkan di Admin › Pengaturan › Terjemahan. */
export function LanguageToggle() {
  const { bahasa, tersedia } = useBahasa()
  if (!tersedia) return null
  const en = bahasa === "en"
  return (
    <Button variant="ghost" className="h-11 min-w-11 px-2 font-semibold" lang={en ? "id" : "en"} aria-label={en ? "Ganti ke Bahasa Indonesia" : "Switch to English"} onClick={() => gantiBahasa(en ? "id" : "en")}>
      {en ? "ID" : "EN"}
    </Button>
  )
}

export function WaButton({ text, children, className, size = "lg", ...props }) {
  const t = useT()
  return (
    <Button asChild size={size} className={cn("bg-whatsapp text-white hover:bg-[#166534]", className)} {...props}>
      <a href={waLink(text ?? t("Halo Andrean, saya mau tanya soal AndDev."))} target="_blank" rel="noopener noreferrer">
        <WhatsAppIcon />
        {children ?? t("Chat WhatsApp")}
      </a>
    </Button>
  )
}

export function KonsultasiButton({ children, className, size = "lg", variant = "default", ...props }) {
  const t = useT()
  return (
    <Button asChild size={size} variant={variant} className={className} {...props}>
      <a href={konsultasiLink(t("Halo Andrean, saya mau jadwalkan konsultasi gratis. Kebutuhan saya: "))} target="_blank" rel="noopener noreferrer">
        <CalendarCheck aria-hidden />
        {children ?? t("Konsultasi gratis")}
      </a>
    </Button>
  )
}

/**
 * Pendamping KonsultasiButton. Selama booking belum aktif, konsultasi juga membuka WhatsApp,
 * jadi tombol kedua mengarah ke form supaya dua tombol tidak melakukan hal yang sama.
 */
export function AltContactButton({ text, className }) {
  const t = useT()
  if (BOOKING_AKTIF) return <WaButton text={text} className={className} />
  return (
    <Button asChild size="lg" variant="outline" className={className}>
      <Link to="/kontak">{t("Isi form kontak")}</Link>
    </Button>
  )
}

// Halaman aktif ditandai garis bawah, bukan hanya warna
const linkCls = ({ isActive }) =>
  cn(
    "inline-flex min-h-11 items-center px-3 font-medium underline decoration-2 underline-offset-8 transition-colors hover:text-foreground",
    isActive ? "text-foreground decoration-brand" : "text-muted-foreground decoration-transparent",
  )

/** Dipisah karena SheetClose asChild menggabungkan className sebagai string dan merusak className berbentuk fungsi. */
function MenuLink(props) {
  return <NavLink {...props} className={(s) => cn(linkCls(s), "px-0 text-lg")} />
}

export function Navbar() {
  const t = useT()
  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b bg-background">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:rounded focus:bg-background focus:z-10 focus:px-3 focus:py-2">
        {t("Lewati ke konten")}
      </a>
      <nav className="container-page flex h-16 items-center justify-between gap-4" aria-label={t("Utama")}>
        <Link to="/" aria-label={t("AndDev, ke beranda")} className="inline-flex min-h-11 items-center">
          <Logo />
        </Link>
        <div className="hidden items-center gap-1 md:flex">
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} className={linkCls}>
              {t(n.label)}
            </NavLink>
          ))}
        </div>
        <div className="flex items-center gap-1">
          <LanguageToggle />
          <ThemeToggle />
          <KonsultasiButton size="default" className="ml-2 hidden lg:inline-flex" />
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" className="h-11 gap-2 px-3 text-base md:hidden">
                <Menu aria-hidden className="size-5" /> {t("Menu")}
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="site w-72">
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
                    <MenuLink to={n.to}>{t(n.label)}</MenuLink>
                  </SheetClose>
                ))}
                <KonsultasiButton className="mt-4 w-full" />
                {BOOKING_AKTIF ? (
                  <WaButton className="mt-2 w-full" />
                ) : (
                  <a className="inline-flex min-h-11 items-center gap-2" href={`mailto:${SITE.email}`}>
                    {SITE.email}
                  </a>
                )}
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
  const t = useT()
  const socials = Object.entries(SITE.socials).filter(([, url]) => url)
  const link = "inline-flex min-h-11 min-w-11 items-center hover:text-brand hover:underline hover:underline-offset-4"
  return (
    <footer className="border-t pb-20 md:pb-0">
      <div className="container-page grid gap-8 py-12 md:grid-cols-[1fr_auto] md:gap-16">
        <div>
          <Logo />
          <p className="mt-4 max-w-sm text-muted-foreground">{t("Studio game, website, dan sistem informasi. Dijalankan oleh {owner}.", { owner: SITE.owner })}</p>
          <a className={cn(link, "mt-2")} href={`mailto:${SITE.email}`}>
            {SITE.email}
          </a>
          {filled(SITE.responseHours) && (
            <p className="text-muted-foreground">
              <Text>{SITE.responseHours}</Text>
            </p>
          )}
        </div>
        <nav aria-label={t("Kaki halaman")}>
          <ul className="grid grid-cols-2 gap-x-10 sm:grid-cols-3">
            {[...NAV, { to: "/produk", label: teks("Rilis & aset") }, { to: "/layanan#faq", label: teks("Tanya jawab") }].map((n) => (
              <li key={n.to}>
                <Link className={link} to={n.to}>
                  {t(n.label)}
                </Link>
              </li>
            ))}
            {socials.map(([k, url]) => (
              <li key={k}>
                <a className={link} href={url} target="_blank" rel="noopener noreferrer me">
                  {SOCIAL_LABEL[k]}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <p className="container-page border-t py-5 text-sm text-muted-foreground">
        © {new Date().getFullYear()} {SITE.name}
      </p>
    </footer>
  )
}

export function WhatsAppFab() {
  const t = useT()
  return (
    <a
      href={waLink(t("Halo Andrean, saya mau tanya soal AndDev."))}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t("Chat WhatsApp")}
      className="fixed right-[max(1.25rem,env(safe-area-inset-right))] bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-40 grid size-14 place-items-center rounded-full bg-whatsapp text-white shadow-lg shadow-black/20 transition-colors hover:bg-[#166534] focus-visible:ring-4 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:outline-none active:bg-[#14532d]"
    >
      <WhatsAppIcon className="size-7" />
    </a>
  )
}
