import { Link } from "react-router"
import { Button } from "@/components/ui/button"
import { Seo } from "@/components/site/primitives"

export default function NotFound() {
  return (
    <section className="container-page grid min-h-[70svh] place-items-center pt-24 text-center">
      <Seo title="Halaman tidak ditemukan" noindex />
      <div>
        <p className="font-heading text-7xl font-bold text-brand/40">404</p>
        <h1 className="mt-4 font-heading text-2xl font-bold">Halaman tidak ditemukan.</h1>
        <p className="mt-2 text-muted-foreground">Mungkin tautannya salah atau halamannya sudah dipindahkan.</p>
        <Button asChild size="lg" className="mt-6">
          <Link to="/">Kembali ke beranda</Link>
        </Button>
      </div>
    </section>
  )
}
