import { Link } from "react-router"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { PageHero, Reveal, Section, SectionHead, Seo, Stagger, StaggerItem, Text, isTodo } from "@/components/site/primitives"
import { CheckList, CtaBlock, FaqList } from "@/components/site/blocks"
import { KonsultasiButton, WaButton } from "@/components/site/chrome"
import { PLANS, SERVICES } from "@/data/services"
import { FAQ } from "@/data/faq"
import { SITE } from "@/config/site"
import { cn } from "@/lib/utils"

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "FAQPage",
      mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
    ...SERVICES.map((s) => ({
      "@type": "Service",
      name: s.title,
      description: s.long,
      provider: { "@type": "Organization", "@id": `${SITE.url}/#organization`, name: SITE.name, url: `${SITE.url}/` },
      areaServed: "ID",
    })),
  ],
}

export default function Services() {
  return (
    <>
      <Seo path="/layanan" jsonLd={jsonLd} />
      <PageHero crumbs={[{ label: "Layanan" }]} title="Layanan yang jelas, hasil yang bisa dipakai.">
        Dari halaman web sederhana sampai sistem operasional lengkap. Setiap proyek dimulai dengan diskusi kebutuhan, jadi Anda hanya membayar yang benar-benar dipakai.
        <span className="mt-6 flex flex-wrap gap-3">
          <KonsultasiButton />
          <WaButton text="Halo Andrean, saya mau tanya soal layanan AndDev." />
        </span>
      </PageHero>

      <Section className="pt-4 md:pt-6">
        <div className="divide-y rounded-2xl border bg-card">
          {SERVICES.map((s, i) => (
            <Reveal key={s.id} className="grid scroll-mt-24 gap-6 p-6 md:grid-cols-2 md:p-8" >
              <div id={s.id} className="scroll-mt-24">
                <span className="text-xs font-semibold tracking-widest text-brand">{String(i + 1).padStart(2, "0")}</span>
                <h2 className="mt-1 flex items-center gap-2 font-heading text-xl font-semibold">
                  <s.icon className="size-5 text-brand" /> {s.title}
                </h2>
                <p className="mt-2 text-muted-foreground">{s.long}</p>
              </div>
              <CheckList items={s.deliverables} />
            </Reveal>
          ))}
        </div>
      </Section>

      <Section alt id="paket">
        <SectionHead eyebrow="Paket" title="Pilih titik awal, sesuaikan sesuai kebutuhan.">
          Harga final bergantung pada lingkup pekerjaan. Hubungi saya untuk penawaran yang pas.
        </SectionHead>
        <Stagger className="grid gap-5 lg:grid-cols-3">
          {PLANS.map((p) => (
            <StaggerItem key={p.id}>
              <Card className={cn("h-full", p.featured && "ring-2 ring-brand shadow-xl lg:-translate-y-2")}>
                <CardContent className="flex h-full flex-col gap-5">
                  <Badge variant={p.featured ? "default" : "secondary"} className={cn(p.featured && "bg-brand text-brand-foreground")}>
                    {p.id}
                    {p.featured && " · paling sering dipilih"}
                  </Badge>
                  <div>
                    <h3 className="font-heading text-xl font-semibold">{p.title}</h3>
                    <p className="text-sm text-muted-foreground">{p.subtitle}</p>
                  </div>
                  <div className={cn("font-heading text-2xl font-bold", isTodo(p.price) && "text-base font-normal")}>
                    <Text fallback="Harga menyesuaikan kebutuhan">{p.price}</Text>
                  </div>
                  <CheckList items={p.features} />
                  <Button asChild size="lg" variant={p.featured ? "default" : "outline"} className="mt-auto">
                    <Link to={`/kontak?paket=${p.id}`}>{p.cta}</Link>
                  </Button>
                </CardContent>
              </Card>
            </StaggerItem>
          ))}
        </Stagger>
      </Section>

      <Section id="faq">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr]">
          <SectionHead eyebrow="FAQ" title="Pertanyaan yang sering muncul." className="mb-0">
            Tidak menemukan jawabannya? Tanyakan langsung.
            <div className="mt-5">
              <WaButton text="Halo Andrean, saya mau tanya soal layanan AndDev." />
            </div>
          </SectionHead>
          <FaqList />
        </div>
      </Section>

      <CtaBlock title="Belum yakin paket mana yang cocok?" text="Ceritakan kebutuhan Anda singkat saja. Saya bantu arahkan ke pilihan yang paling masuk akal." primary={<KonsultasiButton />} secondary={<WaButton />} />
    </>
  )
}
