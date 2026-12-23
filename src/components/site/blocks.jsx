// Blok konten yang dipakai di beberapa halaman.
import { Link } from "react-router"
import { Check, ImageIcon } from "lucide-react"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { FAQ } from "@/data/faq"
import { TESTIMONIALS } from "@/data/content"
import { Section, SectionHead, TodoHint, filled } from "./primitives"
import { AltContactButton, KonsultasiButton } from "./chrome"
import { cn } from "@/lib/utils"
import { useState } from "react"
import { imageUrl } from "@/lib/image"
import { useT } from "@/lib/bahasa"

export function CheckList({ items, className }) {
  const t = useT()
  return (
    <ul className={cn("space-y-2", className)}>
      {items.map((item) => (
        <li key={item} className="flex gap-2.5">
          <Check aria-hidden className="mt-1 size-4 shrink-0 text-muted-foreground" />
          <span>{t(item)}</span>
        </li>
      ))}
    </ul>
  )
}

/** Gambar proyek dengan sudut undakan piksel (DESIGN.md). Bila file belum ada, tampil placeholder polos. */
export function ProjectCover({ src, alt, className, priority = false }) {
  const [failed, setFailed] = useState(!src)
  if (failed) {
    return (
      <div className={cn("pixel-cut grid aspect-video place-items-center bg-muted text-muted-foreground", className)}>
        <span className="flex flex-col items-center gap-2 text-sm">
          <ImageIcon aria-hidden className="size-6" />
          <TodoHint>{src?.startsWith("/") ? `Tambahkan screenshot: public${src}` : "Tambahkan gambar di Admin › Portofolio"}</TodoHint>
        </span>
      </div>
    )
  }
  return (
    <img
      src={imageUrl(src, "f_auto,q_auto,w_1280")}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
      width={1280}
      height={720}
      onError={() => setFailed(true)}
      className={cn("pixel-cut aspect-video w-full object-cover", className)}
    />
  )
}

/** Satu proyek. `wide` dipakai saat hanya ada satu proyek: gambar dan teks berdampingan, bukan kartu kecil di grid kosong. */
export function ProjectCard({ project, wide = false }) {
  const t = useT()
  return (
    <article className={cn("grid content-start gap-5", wide && "lg:grid-cols-[1.6fr_1fr] lg:items-center lg:gap-10")}>
      <ProjectCover src={project.image_url} alt={t("Tampilan {title}", { title: project.title })} priority={wide} />
      <div>
        <h2 className={cn("font-display text-xl", wide && "sm:text-2xl md:text-3xl")}>{project.title}</h2>
        {project.tags?.length > 0 && <p className="mt-1 text-sm text-muted-foreground">{project.tags.map((tag) => t(tag)).join(", ")}</p>}
        <p className={cn("mt-3", !wide && "line-clamp-4")}>{t(filled(project.summary) || filled(project.headline))}</p>
        <Link to={`/proyek/${project.slug}`} className="mt-2 inline-flex min-h-11 items-center font-semibold underline decoration-brand decoration-2 underline-offset-4 hover:text-brand">
          {t("Baca tentang {title}", { title: project.title })}
        </Link>
      </div>
    </article>
  )
}

/** Penutup halaman: ajakan di kiri, tombol di kanan. */
export function CtaBlock({ title, text, primary, secondary }) {
  return (
    <section className="border-t">
      <div className="container-page grid items-center gap-6 py-12 md:grid-cols-[1fr_auto] md:gap-12 md:py-16">
        <div>
          <h2 className="font-display text-2xl leading-tight md:text-3xl">{title}</h2>
          <p className="mt-2 max-w-xl text-muted-foreground">{text}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          {primary ?? <KonsultasiButton />}
          {secondary ?? <AltContactButton />}
        </div>
      </div>
    </section>
  )
}

export function FaqList({ items = FAQ }) {
  const t = useT()
  return (
    <Accordion type="single" collapsible defaultValue="item-0" className="border-y">
      {items.map((f, i) => (
        <AccordionItem key={f.q} value={`item-${i}`}>
          <AccordionTrigger className="py-4 text-base font-semibold">{t(f.q)}</AccordionTrigger>
          <AccordionContent className="max-w-prose pb-5 text-base text-muted-foreground">{t(f.a)}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  )
}

/** Hanya tampil bila ada testimoni asli di data/content.js */
export function Testimonials() {
  const t = useT()
  if (!TESTIMONIALS.length) return null
  return (
    <Section alt>
      <SectionHead title={t("Kata klien kami")} />
      <div className="grid gap-10 md:grid-cols-2">
        {TESTIMONIALS.map((testi) => (
          <figure key={testi.name}>
            <blockquote className="text-lg leading-relaxed">“{testi.quote}”</blockquote>
            <figcaption className="mt-4 flex items-center gap-3 text-sm">
              {testi.avatar && <img src={testi.avatar} alt="" width={36} height={36} className="size-9 rounded-full object-cover" loading="lazy" />}
              <span>
                <strong className="block">{testi.name}</strong>
                <span className="text-muted-foreground">{t(testi.role)}</span>
              </span>
            </figcaption>
          </figure>
        ))}
      </div>
    </Section>
  )
}
