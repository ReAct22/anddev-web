import { Link } from "react-router"
import { Button } from "@/components/ui/button"
import { Seo } from "@/components/site/primitives"
import { useT } from "@/lib/bahasa"

export default function NotFound() {
  const t = useT()
  return (
    <section className="container-page grid min-h-[70svh] place-items-center pt-24 text-center">
      <Seo title={t("Halaman tidak ditemukan")} noindex />
      <div>
        <p className="font-display text-7xl text-muted-foreground">404</p>
        <h1 className="mt-4 font-display text-2xl">{t("Halaman tidak ditemukan")}</h1>
        <p className="mt-2 text-muted-foreground">{t("Mungkin tautannya salah atau halamannya sudah dipindahkan.")}</p>
        <Button asChild size="lg" className="mt-6">
          <Link to="/">{t("Kembali ke beranda")}</Link>
        </Button>
      </div>
    </section>
  )
}
