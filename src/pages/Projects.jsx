import { Link, useParams } from "react-router"
import { ArrowRight, ExternalLink } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { PageHero, Reveal, Section, Seo, Stagger, StaggerItem, Text, isTodo } from "@/components/site/primitives"
import { CtaBlock, ProjectCard, ProjectCover } from "@/components/site/blocks"
import { PROJECTS, getProject } from "@/data/content"
import { SITE } from "@/config/site"
import NotFound from "./NotFound"

export function ProjectList() {
  return (
    <>
      <Seo path="/proyek" />
      <PageHero crumbs={[{ label: "Proyek" }]} title="Karya yang sudah saya bangun.">
        Setiap studi kasus menjelaskan masalah, solusi, teknologi, dan hasilnya.
      </PageHero>
      <Section className="pt-4 md:pt-6">
        <Stagger className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {PROJECTS.map((p) => (
            <StaggerItem key={p.slug}>
              <ProjectCard project={p} />
            </StaggerItem>
          ))}
        </Stagger>
      </Section>
      <CtaBlock title="Punya kebutuhan serupa?" text="Ceritakan alur kerja Anda, saya rancangkan solusinya." />
    </>
  )
}

const BLOCKS = [
  { key: "problem", eyebrow: "Masalah", title: "Apa yang ingin dipecahkan" },
  { key: "solution", eyebrow: "Solusi", title: "Pendekatan yang dipilih" },
  { key: "stack", eyebrow: "Teknologi", title: "Yang dipakai" },
  { key: "result", eyebrow: "Hasil", title: "Dampaknya" },
]

export function ProjectDetail() {
  const { slug } = useParams()
  const p = getProject(slug)
  if (!p) return <NotFound />
  const idx = PROJECTS.indexOf(p)
  const next = PROJECTS[(idx + 1) % PROJECTS.length]
  const description = isTodo(p.summary) ? p.headline : p.summary

  return (
    <>
      <Seo
        title={p.title}
        path={`/proyek/${p.slug}`}
        description={description}
        image={p.image}
        type="article"
        jsonLd={{ "@context": "https://schema.org", "@type": "CreativeWork", name: p.title, description, author: { "@type": "Person", name: SITE.owner }, url: `${SITE.url}/proyek/${p.slug}` }}
      />
      <PageHero crumbs={[{ label: "Proyek", to: "/proyek" }, { label: p.title }]} title={p.headline}>
        <Text>{p.summary}</Text>
      </PageHero>
      <div className="container-page">
        <Reveal as="dl" className="flex flex-wrap gap-x-10 gap-y-4 border-y py-5 text-sm">
          {[
            ["Peran", p.role],
            ["Durasi", p.duration],
            ["Tipe", p.type],
          ].map(([k, v]) => (
            <div key={k}>
              <dt className="text-muted-foreground">{k}</dt>
              <dd className="mt-1 font-medium">
                <Text>{v}</Text>
              </dd>
            </div>
          ))}
          {p.demoUrl && (
            <div className="ml-auto self-center">
              <Button asChild variant="outline">
                <a href={p.demoUrl} target="_blank" rel="noopener noreferrer">
                  Lihat demo <ExternalLink />
                </a>
              </Button>
            </div>
          )}
        </Reveal>
      </div>
      <Section className="pt-10 md:pt-12">
        <Reveal className="mb-14 overflow-hidden rounded-2xl border shadow-sm">
          <ProjectCover src={p.image} alt={`Tampilan ${p.title}`} />
        </Reveal>
        <div className="grid gap-12 md:grid-cols-2">
          {BLOCKS.map((b) => (
            <Reveal key={b.key}>
              <span className="text-xs font-semibold tracking-widest text-brand uppercase">{b.eyebrow}</span>
              <h2 className="mt-1 font-heading text-2xl font-semibold">{b.title}</h2>
              {b.key === "stack" ? (
                <div className="mt-4 flex flex-wrap gap-2">
                  {p.stack.map((t) =>
                    isTodo(t) ? (
                      <Text key={t} className="text-sm">
                        {t}
                      </Text>
                    ) : (
                      <Badge key={t} variant="outline" className="px-3 py-1">
                        {t}
                      </Badge>
                    ),
                  )}
                </div>
              ) : (
                <p className="mt-3 leading-relaxed text-muted-foreground">
                  <Text>{p[b.key]}</Text>
                </p>
              )}
            </Reveal>
          ))}
        </div>
      </Section>
      <CtaBlock
        title={p.cta}
        text="Ceritakan alur kerja Anda, saya rancangkan solusinya."
        primary={
          <Button asChild size="lg">
            <Link to="/kontak">Diskusi Proyek</Link>
          </Button>
        }
        secondary={
          next !== p && (
            <Button asChild size="lg" variant="outline">
              <Link to={`/proyek/${next.slug}`}>
                Lihat {next.title} <ArrowRight />
              </Link>
            </Button>
          )
        }
      />
    </>
  )
}
