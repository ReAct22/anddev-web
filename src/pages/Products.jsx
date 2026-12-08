import { Link } from "react-router"
import { Package } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { PageHero, Section, Seo, Stagger, StaggerItem } from "@/components/site/primitives"
import { CheckList, CtaBlock } from "@/components/site/blocks"
import { WaButton } from "@/components/site/chrome"
import { useFetch } from "@/hooks/use-fetch"
import { usePortfolios } from "@/hooks/use-portfolios"
import { publicService } from "@/services"
import { formatRupiah } from "@/lib/format"
import { imageUrl } from "@/lib/image"

/**
 * Deskripsi produk dari API (teks biasa). Baris berurutan yang diawali "- " atau "• " menjadi checklist,
 * baris lain menjadi paragraf.
 */
function parseDescription(text = "") {
  const blocks = []
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim()
    if (!line) continue
    const bullet = line.match(/^[-•*]\s+(.*)$/)
    const last = blocks.at(-1)
    if (bullet) {
      if (last?.type === "list") last.items.push(bullet[1])
      else blocks.push({ type: "list", items: [bullet[1]] })
    } else blocks.push({ type: "p", text: line })
  }
  return blocks
}

function ProductCard({ p, hasCaseStudy }) {
  return (
    <Card className="h-full overflow-hidden pt-0">
      {p.image_url ? (
        <img src={imageUrl(p.image_url)} alt={p.name} loading="lazy" className="aspect-video w-full border-b object-cover" />
      ) : (
        <div className="grid aspect-video w-full place-items-center border-b bg-muted/60 text-muted-foreground">
          <Package className="size-10" />
        </div>
      )}
      <CardContent className="flex h-full flex-col gap-5">
        <div>
          <h2 className="font-heading text-2xl font-bold">{p.name}</h2>
          {p.summary && <p className="mt-1 text-muted-foreground">{p.summary}</p>}
        </div>
        {parseDescription(p.description).map((b, i) =>
          b.type === "list" ? (
            <CheckList key={i} items={b.items} />
          ) : (
            <p key={i} className="text-sm text-muted-foreground">
              {b.text}
            </p>
          ),
        )}
        <div className="rounded-lg bg-muted/60 p-4 text-sm">
          <span className="text-muted-foreground">Harga: </span>
          <span className="font-medium">{p.price > 0 ? `mulai ${formatRupiah(p.price)}` : "hubungi kami untuk penawaran"}</span>
        </div>
        <div className="mt-auto flex flex-wrap gap-3">
          <WaButton size="default" text={`Halo Andrean, saya tertarik dengan ${p.name}.`}>
            Tanya {p.name}
          </WaButton>
          {hasCaseStudy && (
            <Button asChild variant="ghost">
              <Link to={`/proyek/${p.slug}`}>Studi kasus</Link>
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

function Notice({ title, text, children }) {
  return (
    <Card>
      <CardContent className="py-10 text-center">
        <h2 className="font-heading text-xl font-semibold">{title}</h2>
        <p className="mt-2 text-sm text-muted-foreground">{text}</p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">{children}</div>
      </CardContent>
    </Card>
  )
}

export default function Products() {
  // Katalog dari API (GET /public/products): hanya produk Tayang, urut sesuai "Urutan" di admin
  const { data: products, loading, error, reload } = useFetch(() => publicService.products({ per_page: 100 }), [])
  // Tombol "Studi kasus" muncul bila ada portofolio published dengan slug yang sama
  const { portfolios } = usePortfolios()
  const caseStudySlugs = new Set(portfolios.map((x) => x.slug))

  return (
    <>
      <Seo path="/produk" />
      <PageHero crumbs={[{ label: "Rilis & Aset" }]} title="Game rilis, template & aset siap pakai.">
        Mainkan karya studio kami atau gunakan template mekanik dan aset game yang sudah teruji untuk mempercepat produksi Anda.
      </PageHero>
      <Section className="pt-4 md:pt-6">
        {loading && !products ? (
          <div className="grid gap-6 lg:grid-cols-2" aria-busy="true">
            {[0, 1].map((i) => (
              <Skeleton key={i} className="h-[28rem] rounded-xl" />
            ))}
          </div>
        ) : error ? (
          <Notice title="Katalog belum bisa dimuat" text={error.message}>
            <Button variant="outline" onClick={reload}>
              Coba lagi
            </Button>
            <WaButton size="default" text="Halo Andrean, saya mau tanya soal game atau aset AndDev Studio." />
          </Notice>
        ) : !products?.length ? (
          <Notice title="Katalog sedang disiapkan" text="Game rilis, template mekanik, dan aset siap pakai akan segera tampil di sini. Sementara itu, tanyakan langsung kebutuhan Anda.">
            <WaButton size="default" text="Halo Andrean, saya mau tanya soal game atau aset AndDev Studio." />
          </Notice>
        ) : (
          <Stagger className="grid gap-6 lg:grid-cols-2">
            {products.map((p) => (
              <StaggerItem key={p.id}>
                <ProductCard p={p} hasCaseStudy={caseStudySlugs.has(p.slug)} />
              </StaggerItem>
            ))}
          </Stagger>
        )}
      </Section>
      <CtaBlock title="Butuh kustomisasi game atau aset?" text="Template dan sistem gameplay dapat disesuaikan dengan branding, mekanik, dan target platform Anda." />
    </>
  )
}
