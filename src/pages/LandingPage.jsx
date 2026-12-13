// Landing page dari builder untuk pengunjung: /p/:slug (versi tayang) dan /p/preview/:token (draf).
// Render diambil dari "/rsc" supaya kode editor tidak ikut dimuat.
import { useParams } from "react-router"
import { Render } from "@puckeditor/core/rsc"
import { Button } from "@/components/ui/button"
import { Seo } from "@/components/site/primitives"
import { useFetch } from "@/hooks/use-fetch"
import { config } from "@/landing/blocks"
import { publicService } from "@/services"

const Pesan = ({ judul, children }) => (
  <main className="grid min-h-svh place-items-center p-6 text-center">
    <Seo title={judul} noindex />
    <div className="space-y-4">
      <h1 className="font-heading text-xl font-semibold">{judul}</h1>
      {children}
    </div>
  </main>
)

export default function LandingPage() {
  const { slug, token } = useParams()
  const { data, loading, error, reload } = useFetch(() => (token ? publicService.landingPreview(token) : publicService.landingPage(slug)), [slug, token])

  if (loading) return <div className="min-h-svh" role="status" aria-label="Memuat halaman" />
  if (error?.status === 404)
    return (
      <Pesan judul="Halaman ini tidak ada">
        <p className="text-sm text-muted-foreground">{token ? "Link preview-nya salah, atau halamannya sudah dihapus." : "Alamatnya salah, atau halamannya sudah tidak tayang."}</p>
        <Button asChild className="min-h-11">
          <a href="/">Buka beranda AndDev</a>
        </Button>
      </Pesan>
    )
  if (error)
    return (
      <Pesan judul="Halaman belum bisa dimuat">
        <p className="text-sm text-muted-foreground">{error.message}</p>
        <Button className="min-h-11" onClick={reload}>
          Coba lagi
        </Button>
      </Pesan>
    )

  const { title, deskripsi } = data.content.root.props ?? {}
  return (
    <main>
      <Seo title={title || data.name} description={deskripsi || undefined} path={`/p/${data.slug}`} noindex={!!token} />
      {data.content.content.length ? (
        <Render config={config} data={data.content} metadata={{ mode: token ? "preview" : "tayang", slug: data.slug }} />
      ) : (
        <p className="p-10 text-center">Halaman ini belum punya isi.</p>
      )}
    </main>
  )
}
