import { Link, useParams } from "react-router"
import { ArrowRight, ExternalLink } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { PageHero, Reveal, Section, Seo, Text, filled, isTodo } from "@/components/site/primitives"
import { CtaBlock, ProjectCover } from "@/components/site/blocks"
import { PortfolioGrid } from "@/components/site/portfolio-grid"
import { SITE, pageUrl } from "@/config/site"
import { useFetch } from "@/hooks/use-fetch"
import { usePortfolios } from "@/hooks/use-portfolios"
import { publicService } from "@/services"
import NotFound from "./NotFound"
import { ogImageUrl } from "@/lib/image"

export function ProjectList() {
  return (
    <>
      <Seo path="/proyek" />
      <PageHero crumbs={[{ label: "Game & Proyek" }]} title="Game orisinal & showcase proyek.">
        Setiap showcase merangkum konsep, mekanik gameplay, engine yang dipakai, hingga hasil rilis.
      </PageHero>
      <Section className="pt-4 md:pt-6">
        <PortfolioGrid />
      </Section>
      <CtaBlock title="Ingin membangun game atau butuh co-dev?" text="Ceritakan konsep dan target platform Anda, mari kita wujudkan bersama." />
    </>
  )
}

const BLOCKS = [
  { key: "problem", eyebrow: "Konsep & Tantangan", title: "Ide awal & tantangan desain" },
  { key: "solution", eyebrow: "Mekanik & Solusi", title: "Pendekatan gameplay & teknis" },
  { key: "stack", eyebrow: "Engine & Tech", title: "Yang digunakan" },
  { key: "result", eyebrow: "Hasil & Rilis", title: "Pencapaian & dampak" },
]

export function ProjectDetail() {
  const { slug } = useParams()
  const { data: p, loading, error, reload } = useFetch(() => publicService.portfolio(slug), [slug])
  const { portfolios } = usePortfolios()

  if (error?.status === 404) return <NotFound />
  if (error)
    return (
      <Section>
        <Card>
          <CardContent className="py-10 text-center text-sm">
            <p className="text-muted-foreground">{error.message}</p>
            <Button variant="outline" className="mt-4" onClick={reload}>
              Coba lagi
            </Button>
          </CardContent>
        </Card>
      </Section>
    )
  if (loading || !p)
    return (
      <div className="container-page space-y-6 py-16" aria-busy="true">
        <Skeleton className="h-10 w-2/3" />
        <Skeleton className="h-5 w-1/2" />
        <Skeleton className="aspect-video w-full rounded-2xl" />
      </div>
    )

  const idx = portfolios.findIndex((x) => x.slug === p.slug)
  const next = portfolios.length > 1 && idx >= 0 ? portfolios[(idx + 1) % portfolios.length] : null
  const description = (!isTodo(p.summary) && p.summary) || (!isTodo(p.headline) && p.headline) || p.title
  const meta = [
    ["Peran Studio", p.role],
    ["Durasi", p.duration],
    ["Genre / Tipe", p.type],
  ].filter(([, v]) => filled(v))
  // Di produksi, isi yang masih TODO dianggap kosong dan tidak ditampilkan
  const stack = (p.stack ?? []).filter(filled)
  const blocks = BLOCKS.filter((b) => (b.key === "stack" ? stack.length : filled(p[b.key])))

  return (
    <>
      <Seo
        title={p.title}
        path={`/proyek/${p.slug}`}
        description={description}
        image={p.image_url ? ogImageUrl(p.image_url) : undefined}
        type="article"
        jsonLd={{ "@context": "https://schema.org", "@type": "CreativeWork", name: p.title, description, author: { "@type": "Person", name: SITE.owner }, url: pageUrl(`/proyek/${p.slug}`) }}
      />
      <PageHero crumbs={[{ label: "Game & Proyek", to: "/proyek" }, { label: p.title }]} title={filled(p.headline) || p.title}>
        {filled(p.summary) && <Text>{p.summary}</Text>}
      </PageHero>
      {(meta.length > 0 || p.demo_url) && (
        <div className="container-page">
          <Reveal as="dl" className="flex flex-wrap gap-x-10 gap-y-4 border-y py-5 text-sm">
            {meta.map(([k, v]) => (
              <div key={k}>
                <dt className="text-muted-foreground">{k}</dt>
                <dd className="mt-1 font-medium">
                  <Text>{v}</Text>
                </dd>
              </div>
            ))}
            {p.demo_url && (
              <div className="ml-auto self-center">
                <Button asChild variant="outline">
                  <a href={p.demo_url} target="_blank" rel="noopener noreferrer">
                    Mainkan / Lihat Demo <ExternalLink />
                  </a>
                </Button>
              </div>
            )}
          </Reveal>
        </div>
      )}
      <Section className="pt-10 md:pt-12">
        <Reveal className="mb-14 overflow-hidden rounded-2xl border shadow-sm">
          <ProjectCover key={p.image_url} src={p.image_url} alt={`Tampilan ${p.title}`} />
        </Reveal>
        <div className="grid gap-12 md:grid-cols-2">
          {blocks.map((b) => (
            <Reveal key={b.key}>
              <span className="text-xs font-semibold tracking-widest text-brand uppercase">{b.eyebrow}</span>
              <h2 className="mt-1 font-heading text-2xl font-semibold">{b.title}</h2>
              {b.key === "stack" ? (
                <div className="mt-4 flex flex-wrap gap-2">
                  {stack.map((t) =>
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
                <p className="mt-3 leading-relaxed whitespace-pre-line text-muted-foreground">
                  <Text>{p[b.key]}</Text>
                </p>
              )}
            </Reveal>
          ))}
        </div>
      </Section>
      <CtaBlock
        title={p.cta || "Tertarik berkolaborasi atau bikin game serupa?"}
        text="Ceritakan konsep dan target platform Anda, kami bantu rancang produksinya."
        primary={
          <Button asChild size="lg">
            <Link to="/kontak">Diskusi Proyek</Link>
          </Button>
        }
        secondary={
          next && (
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
