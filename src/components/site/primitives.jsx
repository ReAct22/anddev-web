/* eslint-disable react-refresh/only-export-components */
// Komponen kecil yang dipakai di seluruh situs.
import { m, useReducedMotion } from "motion/react"
import { Link } from "react-router"
import { cn } from "@/lib/utils"
import { SITE, pageUrl } from "@/config/site"
import { useBahasa, useT } from "@/lib/bahasa"
import SEO_PAGES from "@/data/seo.json"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"

const EASE = [0.22, 1, 0.36, 1]

/**
 * Pengingat konten "TODO:" hanya tampil (kuning) saat `npm run dev`.
 * Di build produksi pengunjung tidak pernah melihatnya: teks TODO disembunyikan atau diganti `fallback`.
 */
export const SHOW_TODO = import.meta.env.DEV
export const isTodo = (v) => typeof v === "string" && v.startsWith("TODO:")
/** Nilai siap tampil: "" bila masih TODO di produksi. */
export const filled = (v) => (isTodo(v) && !SHOW_TODO ? "" : v)

export function Text({ children, as: Tag = "span", className, fallback = null }) {
  const t = useT()
  if (isTodo(children)) {
    if (!SHOW_TODO) return fallback == null ? null : <Tag className={className}>{fallback}</Tag>
    return <Tag className={cn("todo", className)}>{children.replace(/^TODO:\s*/, "")}</Tag>
  }
  return <Tag className={className}>{t(children)}</Tag>
}

/** Petunjuk untuk pemilik situs (mis. "pasang screenshot"), hanya saat development. */
export function TodoHint({ children }) {
  return SHOW_TODO ? <span className="todo">{children}</span> : null
}

/** Muncul halus saat masuk viewport (Motion). */
export function Reveal({ children, className, delay = 0, as = "div", y = 24 }) {
  const reduce = useReducedMotion()
  const Comp = m[as]
  return (
    <Comp
      className={className}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration: 0.6, ease: EASE, delay }}
    >
      {children}
    </Comp>
  )
}

export function Section({ id, alt, className, children }) {
  return (
    <section id={id} className={cn("py-14 md:py-24", alt && "border-y bg-card", className)}>
      <div className="container-page">{children}</div>
    </section>
  )
}

export function SectionHead({ title, children, className }) {
  return (
    <div className={cn("mb-8 max-w-2xl md:mb-10", className)}>
      <h2 className="font-display text-2xl leading-tight sm:text-3xl md:text-4xl">{title}</h2>
      {children && <div className="mt-3 text-muted-foreground">{children}</div>}
    </div>
  )
}

// Area sentuh 44px; margin negatif menjaga teks tetap rata kiri
const CRUMB = "-mx-2 inline-flex min-h-11 min-w-11 items-center justify-center px-2"

/** Judul halaman + breadcrumb. crumbs: [{ label, to? }] */
export function PageHero({ crumbs = [], title, children }) {
  const t = useT()
  return (
    <section className="pt-24 pb-8 md:pt-32 md:pb-10">
      <div className="container-page">
        <Breadcrumb className="mb-2">
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link to="/" className={CRUMB}>{t("Beranda")}</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            {crumbs.map((c, i) => (
              <span key={i} className="contents">
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  {c.to ? (
                    <BreadcrumbLink asChild>
                      <Link to={c.to} className={CRUMB}>{c.label}</Link>
                    </BreadcrumbLink>
                  ) : (
                    <BreadcrumbPage>{c.label}</BreadcrumbPage>
                  )}
                </BreadcrumbItem>
              </span>
            ))}
          </BreadcrumbList>
        </Breadcrumb>
        <h1 className="max-w-4xl font-display text-3xl leading-[1.1] sm:text-4xl md:text-5xl">{title}</h1>
        {children && <div className="mt-4 max-w-2xl text-lg text-muted-foreground">{children}</div>}
      </div>
    </section>
  )
}

/**
 * Meta per halaman. React 19 otomatis memindahkan <title>/<meta>/<link> ke <head>.
 * jsonLd: objek structured data tambahan untuk halaman ini.
 */
export function Seo({ title, description, path = "", image = SITE.ogImage, type = "website", noindex, jsonLd }) {
  const t = useT()
  const { bahasa } = useBahasa()
  // Judul & deskripsi halaman statis diambil dari data/seo.json (juga dipakai scripts/prerender.mjs)
  const page = SEO_PAGES[path] ?? {}
  const pageFullTitle = title == null ? page.fullTitle : undefined
  title = t(title ?? page.title)
  description = t(description ?? page.description ?? SITE.description)
  const fullTitle = t(pageFullTitle) || (title ? `${title} · ${SITE.name}` : `${SITE.name} - ${SITE.tagline}`)
  const url = pageUrl(path)
  const img = image?.startsWith("http") ? image : `${SITE.url}${image}`
  return (
    <>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      {!noindex && <link rel="canonical" href={url} />}
      {noindex && <meta name="robots" content="noindex,nofollow" />}
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:type" content={type} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={img} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:locale" content={bahasa === "en" ? "en_US" : "id_ID"} />
      <meta property="og:site_name" content={SITE.name} />
      <meta name="twitter:card" content="summary_large_image" />
      {jsonLd && <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>}
    </>
  )
}
