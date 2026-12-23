import { Link } from "react-router"
import { Package } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { PageHero, Section, Seo } from "@/components/site/primitives"
import { CheckList, CtaBlock } from "@/components/site/blocks"
import { WaButton } from "@/components/site/chrome"
import { useFetch } from "@/hooks/use-fetch"
import { usePortfolios } from "@/hooks/use-portfolios"
import { publicService } from "@/services"
import { formatRupiah } from "@/lib/format"
import { imageUrl } from "@/lib/image"
import { useT } from "@/lib/bahasa"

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

function Product({ p, hasCaseStudy }) {
  const t = useT()
  return (
    <article className="grid gap-6 border-t py-10 md:grid-cols-2 md:gap-12 md:py-14">
      {p.image_url ? (
        <img src={imageUrl(p.image_url)} alt={p.name} width={1280} height={720} loading="lazy" decoding="async" className="pixel-cut aspect-video w-full self-start object-cover object-top" />
      ) : (
        <div className="grid pixel-cut aspect-video w-full place-items-center bg-muted text-muted-foreground">
          <Package aria-hidden className="size-10" />
        </div>
      )}
      <div className="flex flex-col gap-5">
        <div>
          <h2 className="font-display text-2xl md:text-3xl">{p.name}</h2>
          {p.summary && <p className="mt-1 text-muted-foreground">{t(p.summary)}</p>}
        </div>
        {parseDescription(t(p.description)).map((b, i) =>
          b.type === "list" ? (
            <CheckList key={i} items={b.items} />
          ) : (
            <p key={i} className="max-w-prose">
              {b.text}
            </p>
          ),
        )}
        {p.price > 0 && <p className="text-lg font-bold">{t("Mulai {harga}", { harga: formatRupiah(p.price) })}</p>}
        <div className="flex flex-wrap gap-3">
          <WaButton size="default" text={t("Halo Andrean, saya tertarik dengan {name}.", { name: p.name })}>
            {t("Tanya {name}", { name: p.name })}
          </WaButton>
          {hasCaseStudy && (
            <Button asChild variant="ghost">
              <Link to={`/proyek/${p.slug}`}>{t("Baca proses pembuatannya")}</Link>
            </Button>
          )}
        </div>
      </div>
    </article>
  )
}

function Notice({ title, text, children }) {
  return (
    <div className="border-y py-10">
      <h2 className="text-xl font-bold">{title}</h2>
      <p className="mt-2 text-muted-foreground">{text}</p>
      <div className="mt-5 flex flex-wrap gap-3">{children}</div>
    </div>
  )
}

export default function Products() {
  const t = useT()
  // Katalog dari API (GET /public/products): hanya produk Tayang, urut sesuai "Urutan" di admin
  const { data: products, loading, error, reload } = useFetch(() => publicService.products({ per_page: 100 }), [])
  // Tombol "Studi kasus" muncul bila ada portofolio published dengan slug yang sama
  const { portfolios } = usePortfolios()
  const caseStudySlugs = new Set(portfolios.map((x) => x.slug))

  return (
    <>
      <Seo path="/produk" />
      <PageHero crumbs={[{ label: t("Rilis & aset") }]} title={t("Rilis dan aset")}>
        {t("Game yang sudah rilis, juga template dan aset yang bisa Anda pakai.")}
      </PageHero>
      <Section className="pt-4 md:pt-6">
        {loading && !products ? (
          <div className="grid gap-6 md:grid-cols-2 md:gap-12" aria-busy="true">
            <p className="sr-only" role="status">
              {t("Memuat katalog")}
            </p>
            <Skeleton className="aspect-video rounded-none" />
            <Skeleton className="h-48 rounded-none" />
          </div>
        ) : error ? (
          <Notice title={t("Katalog gagal dimuat")} text={t(error.message)}>
            <Button variant="outline" onClick={reload}>
              {t("Muat ulang")}
            </Button>
            <WaButton size="default" text={t("Halo Andrean, saya mau tanya soal game atau aset AndDev.")} />
          </Notice>
        ) : !products?.length ? (
          <Notice title={t("Belum ada rilis di katalog ini")} text={t("Kalau mencari sesuatu yang spesifik, tanyakan langsung lewat WhatsApp.")}>
            <WaButton size="default" text={t("Halo Andrean, saya mau tanya soal game atau aset AndDev.")} />
          </Notice>
        ) : (
          products.map((p) => <Product key={p.id} p={p} hasCaseStudy={caseStudySlugs.has(p.slug)} />)
        )}
      </Section>
      <CtaBlock title={t("Butuh versi yang disesuaikan?")} text={t("Ceritakan apa yang perlu diubah, kami hitung waktu dan biayanya.")} />
    </>
  )
}
