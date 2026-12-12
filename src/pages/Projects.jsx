import { Link, useParams } from "react-router"
import { ExternalLink } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { PageHero, Section, Seo, Text, filled, isTodo } from "@/components/site/primitives"
import { CtaBlock, ProjectCover } from "@/components/site/blocks"
import { WaButton } from "@/components/site/chrome"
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
      <PageHero crumbs={[{ label: "Game" }]} title="Game dan proyek kami">
        Tiap halaman menceritakan ide awalnya, cara kami membangunnya, dan hasil akhirnya.
      </PageHero>
      <Section className="pt-4 md:pt-6">
        <PortfolioGrid />
      </Section>
      <CtaBlock title="Punya proyek yang mau dibuat?" text="Game, website, atau sistem untuk kerja sehari-hari. Ceritakan dulu, kami bantu hitung lingkupnya." />
    </>
  )
}

const BLOCKS = [
  { key: "problem", title: "Ide awal dan tantangannya" },
  { key: "solution", title: "Cara kami membangunnya" },
  { key: "stack", title: "Yang dipakai" },
  { key: "result", title: "Hasilnya" },
]

export function ProjectDetail() {
  const { slug } = useParams()
  const { data: p, loading, error, reload } = useFetch(() => publicService.portfolio(slug), [slug])
  const { portfolios } = usePortfolios()

  if (error?.status === 404) return <NotFound />
  if (error)
    return (
      <Section>
        <div role="alert" className="border-y py-10">
          <h1 className="font-display text-2xl">Halaman proyek gagal dimuat</h1>
          <p className="mt-1 text-muted-foreground">{error.message}</p>
          <Button variant="outline" className="mt-4" onClick={reload}>
            Muat ulang
          </Button>
        </div>
      </Section>
    )
  if (loading || !p)
    return (
      <div className="container-page space-y-6 pt-28 pb-16" aria-busy="true">
        <p className="sr-only" role="status">
          Memuat proyek
        </p>
        <Skeleton className="h-10 w-2/3" />
        <Skeleton className="h-5 w-1/2" />
        <Skeleton className="aspect-video w-full rounded-none" />
      </div>
    )

  const idx = portfolios.findIndex((x) => x.slug === p.slug)
  const next = portfolios.length > 1 && idx >= 0 ? portfolios[(idx + 1) % portfolios.length] : null
  const description = (!isTodo(p.summary) && p.summary) || (!isTodo(p.headline) && p.headline) || p.title
  const meta = [
    ["Peran", p.role],
    ["Durasi", p.duration],
    ["Jenis", p.type],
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
      <PageHero crumbs={[{ label: "Game", to: "/proyek" }, { label: p.title }]} title={p.title}>
        {filled(p.headline) && <p className="font-medium text-foreground"><Text>{p.headline}</Text></p>}
        {filled(p.summary) && <p className="mt-3"><Text>{p.summary}</Text></p>}
      </PageHero>
      {(meta.length > 0 || p.demo_url) && (
        <div className="container-page">
          <div className="flex flex-wrap items-center gap-x-10 gap-y-4 border-y py-5">
            <dl className="flex flex-wrap gap-x-10 gap-y-4">
            {meta.map(([k, v]) => (
              <div key={k}>
                <dt className="text-muted-foreground">{k}</dt>
                <dd className="mt-1 font-medium">
                  <Text>{v}</Text>
                </dd>
              </div>
            ))}
            </dl>
            {p.demo_url && (
              <div className="md:ml-auto">
                <Button asChild className="bg-brand text-brand-foreground hover:bg-brand/85">
                  <a href={p.demo_url} target="_blank" rel="noopener noreferrer">
                    Buka halaman {p.title} <ExternalLink aria-hidden />
                  </a>
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
      <Section className="pt-10 md:pt-12">
        <ProjectCover key={p.image_url} src={p.image_url} alt={`Tampilan ${p.title}`} priority className="mb-12 md:mb-16" />
        {/* Dibaca berurutan seperti cerita: judul di kiri, isi di kanan. */}
        <div className="space-y-10 md:space-y-14">
          {blocks.map((b) => (
            <div key={b.key} className="grid gap-3 border-t pt-6 md:grid-cols-[1fr_2fr] md:gap-12">
              <h2 className="font-display text-xl md:text-2xl">{b.title}</h2>
              {b.key === "stack" ? (
                <ul className="space-y-1 text-lg">
                  {stack.map((t) => (
                    <li key={t}>
                      <Text>{t}</Text>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="max-w-prose text-lg leading-relaxed whitespace-pre-line">
                  <Text>{p[b.key]}</Text>
                </p>
              )}
            </div>
          ))}
        </div>
      </Section>
      <CtaBlock
        title={p.cta || "Mau dibuatkan proyek serupa?"}
        text="Ceritakan idenya, kami bantu hitung lingkup dan waktunya."
        primary={
          <Button asChild size="lg">
            <Link to="/kontak">Isi form kontak</Link>
          </Button>
        }
        secondary={
          next ? (
            <Button asChild size="lg" variant="outline">
              <Link to={`/proyek/${next.slug}`}>
                Lihat {next.title}
              </Link>
            </Button>
          ) : (
            <WaButton />
          )
        }
      />
    </>
  )
}
