// Blok konten yang dipakai di beberapa halaman.
import { Link } from "react-router"
import { ArrowRight, Check, ImageIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { FAQ } from "@/data/faq"
import { TESTIMONIALS } from "@/data/content"
import { Reveal, Section, SectionHead, Stagger, StaggerItem, TodoHint, filled } from "./primitives"
import { WaButton } from "./chrome"
import { cn } from "@/lib/utils"
import { useState } from "react"
import { imageUrl } from "@/lib/image"

export function CheckList({ items, className }) {
  return (
    <ul className={cn("space-y-2.5", className)}>
      {items.map((t) => (
        <li key={t} className="flex gap-2.5 text-sm">
          <Check className="mt-0.5 size-4 shrink-0 text-brand" />
          <span>{t}</span>
        </li>
      ))}
    </ul>
  )
}

/** Gambar proyek; bila file belum ada, tampil placeholder bergradasi. */
export function ProjectCover({ src, alt, className }) {
  const [failed, setFailed] = useState(!src)
  if (failed) {
    return (
      <div
        className={cn(
          "grid aspect-video place-items-center bg-[linear-gradient(135deg,color-mix(in_oklch,var(--brand)_22%,var(--muted)),var(--muted))] text-muted-foreground",
          className,
        )}
      >
        <span className="flex flex-col items-center gap-2 text-xs">
          <ImageIcon className="size-6" />
          <TodoHint>{src?.startsWith("/") ? `Tambahkan screenshot game: public${src}` : "Tambahkan gambar di Admin › Portofolio"}</TodoHint>
        </span>
      </div>
    )
  }
  return <img src={imageUrl(src, "f_auto,q_auto,w_1280")} alt={alt} loading="lazy" decoding="async" width={1280} height={720} onError={() => setFailed(true)} className={cn("aspect-video w-full object-cover", className)} />
}

export function ProjectCard({ project }) {
  return (
    <Card className="group h-full pt-0 transition-shadow hover:shadow-lg">
      <div className="overflow-hidden">
        <ProjectCover src={project.image_url} alt={`Tampilan ${project.title}`} className="transition-transform duration-500 group-hover:scale-[1.03]" />
      </div>
      <CardContent className="flex flex-1 flex-col gap-3">
        <div className="flex flex-wrap gap-1.5">
          {(project.tags ?? []).map((t) => (
            <Badge key={t} variant="secondary">
              {t}
            </Badge>
          ))}
        </div>
        <h3 className="font-heading text-lg font-semibold">{project.title}</h3>
        <p className="text-sm text-muted-foreground">
          {filled(project.summary) || filled(project.headline)}
        </p>
        <Button asChild variant="outline" className="mt-auto self-start">
          <Link to={`/proyek/${project.slug}`}>
            Lihat showcase <ArrowRight />
          </Link>
        </Button>
      </CardContent>
    </Card>
  )
}

export function CtaBlock({ title, text, primary, secondary }) {
  return (
    <section className="container-page mt-8">
      <Reveal className="relative overflow-hidden rounded-3xl border bg-card px-6 py-12 text-center md:px-12 md:py-16">
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-0 bg-[radial-gradient(50%_80%_at_50%_0%,color-mix(in_oklch,var(--brand)_16%,transparent),transparent)]" />
        <div className="relative">
          <h2 className="font-heading text-2xl font-bold tracking-tight md:text-3xl">{title}</h2>
          <p className="mx-auto mt-3 max-w-xl text-muted-foreground">{text}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {primary ?? (
              <Button asChild size="lg">
                <Link to="/kontak">Isi Form Kontak</Link>
              </Button>
            )}
            {secondary ?? <WaButton />}
          </div>
        </div>
      </Reveal>
    </section>
  )
}

export function FaqList({ items = FAQ }) {
  return (
    <Reveal>
      <Accordion type="single" collapsible defaultValue="item-0" className="rounded-xl border bg-card px-4">
        {items.map((f, i) => (
          <AccordionItem key={f.q} value={`item-${i}`}>
            <AccordionTrigger className="text-base">{f.q}</AccordionTrigger>
            <AccordionContent className="text-muted-foreground">{f.a}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </Reveal>
  )
}

/** Hanya tampil bila ada testimoni asli di data/content.js */
export function Testimonials() {
  if (!TESTIMONIALS.length) return null
  return (
    <Section alt>
      <SectionHead eyebrow="Testimoni" title="Kata mereka yang sudah bekerja sama." />
      <Stagger className="grid gap-4 md:grid-cols-3">
        {TESTIMONIALS.map((t) => (
          <StaggerItem key={t.name}>
            <Card className="h-full">
              <CardContent className="flex h-full flex-col gap-4">
                <blockquote className="text-sm leading-relaxed">“{t.quote}”</blockquote>
                <figcaption className="mt-auto flex items-center gap-3 text-sm">
                  {t.avatar && <img src={t.avatar} alt="" className="size-9 rounded-full object-cover" loading="lazy" />}
                  <span>
                    <strong className="block">{t.name}</strong>
                    <span className="text-muted-foreground">{t.role}</span>
                  </span>
                </figcaption>
              </CardContent>
            </Card>
          </StaggerItem>
        ))}
      </Stagger>
    </Section>
  )
}
