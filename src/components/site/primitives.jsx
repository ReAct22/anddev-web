/* eslint-disable react-refresh/only-export-components */
// Komponen kecil yang dipakai di seluruh situs.
import { m, useReducedMotion } from "motion/react"
import { Link } from "react-router"
import { cn } from "@/lib/utils"
import { SITE, pageUrl } from "@/config/site"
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
  if (isTodo(children)) {
    if (!SHOW_TODO) return fallback == null ? null : <Tag className={className}>{fallback}</Tag>
    return <Tag className={cn("todo", className)}>{children.replace(/^TODO:\s*/, "")}</Tag>
  }
  return <Tag className={className}>{children}</Tag>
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

/** Grup yang anak-anaknya muncul berurutan. Bungkus tiap anak dengan <StaggerItem>. */
export function Stagger({ children, className }) {
  const reduce = useReducedMotion()
  return (
    <m.div
      className={className}
      initial={reduce ? false : "hidden"}
      whileInView="show"
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      variants={{ show: { transition: { staggerChildren: 0.08 } } }}
    >
      {children}
    </m.div>
  )
}
export function StaggerItem({ children, className }) {
  return (
    <m.div
      className={className}
      variants={{ hidden: { opacity: 0, y: 28 }, show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE } } }}
    >
      {children}
    </m.div>
  )
}

export function Section({ id, alt, className, children }) {
  return (
    <section id={id} className={cn("py-16 md:py-24", alt && "bg-muted/40", className)}>
      <div className="container-page">{children}</div>
    </section>
  )
}

export function SectionHead({ eyebrow, title, children, className }) {
  return (
    <Reveal className={cn("mb-10 max-w-2xl", className)}>
      {eyebrow && <span className="text-xs font-semibold tracking-widest text-brand uppercase">{eyebrow}</span>}
      <h2 className="mt-2 font-heading text-3xl font-bold tracking-tight md:text-4xl">{title}</h2>
      {children && <div className="mt-3 text-muted-foreground">{children}</div>}
    </Reveal>
  )
}

export function Eyebrow({ children }) {
  return <span className="text-xs font-semibold tracking-widest text-brand uppercase">{children}</span>
}

/** Judul halaman + breadcrumb. crumbs: [{ label, to? }] */
export function PageHero({ crumbs = [], title, children }) {
  return (
    <section className="relative overflow-hidden pt-28 pb-10 md:pt-36">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-80 bg-[radial-gradient(60%_60%_at_50%_0%,color-mix(in_oklch,var(--brand)_18%,transparent),transparent)]" />
      <div className="container-page">
        <Breadcrumb className="mb-5">
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link to="/">Home</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            {crumbs.map((c, i) => (
              <span key={i} className="contents">
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  {c.to ? (
                    <BreadcrumbLink asChild>
                      <Link to={c.to}>{c.label}</Link>
                    </BreadcrumbLink>
                  ) : (
                    <BreadcrumbPage>{c.label}</BreadcrumbPage>
                  )}
                </BreadcrumbItem>
              </span>
            ))}
          </BreadcrumbList>
        </Breadcrumb>
        <Reveal as="h1" className="max-w-3xl font-heading text-4xl font-bold tracking-tight md:text-5xl">
          {title}
        </Reveal>
        {children && (
          <Reveal delay={0.08} className="mt-4 max-w-2xl text-lg text-muted-foreground">
            {children}
          </Reveal>
        )}
      </div>
    </section>
  )
}

/**
 * Meta per halaman. React 19 otomatis memindahkan <title>/<meta>/<link> ke <head>.
 * jsonLd: objek structured data tambahan untuk halaman ini.
 */
export function Seo({ title, description, path = "", image = SITE.ogImage, type = "website", noindex, jsonLd }) {
  // Judul & deskripsi halaman statis diambil dari data/seo.json (juga dipakai scripts/prerender.mjs)
  const page = SEO_PAGES[path] ?? {}
  const pageFullTitle = title == null ? page.fullTitle : undefined
  title = title ?? page.title
  description = description ?? page.description ?? SITE.description
  const fullTitle = pageFullTitle || (title ? `${title} · ${SITE.name}` : `${SITE.name} - ${SITE.tagline}`)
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
      <meta property="og:locale" content="id_ID" />
      <meta property="og:site_name" content={SITE.name} />
      <meta name="twitter:card" content="summary_large_image" />
      {jsonLd && <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>}
    </>
  )
}
