import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { ProjectCard } from "@/components/site/blocks"
import { WaButton } from "@/components/site/chrome"
import { usePortfolios } from "@/hooks/use-portfolios"
import { useT } from "@/lib/bahasa"

/** Daftar proyek dari API (GET /public/portfolios). Satu proyek tampil lebar, dua atau lebih memakai dua kolom. */
export function PortfolioGrid() {
  const t = useT()
  const { portfolios, loading, error, reload } = usePortfolios()

  if (loading && !portfolios.length)
    return (
      <div aria-busy="true">
        <p className="sr-only" role="status">
          {t("Memuat daftar proyek")}
        </p>
        <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr] lg:items-center lg:gap-10">
          <Skeleton className="aspect-video rounded-none" />
          <Skeleton className="h-40 rounded-none" />
        </div>
      </div>
    )
  if (error)
    return (
      <div role="alert" className="border-y py-10">
        <p className="font-semibold">{t("Daftar proyek gagal dimuat.")}</p>
        <p className="mt-1 text-muted-foreground">{t(error.message)}</p>
        <Button variant="outline" className="mt-4" onClick={reload}>
          {t("Muat ulang")}
        </Button>
      </div>
    )
  if (!portfolios.length)
    return (
      <div className="border-y py-10">
        <p className="font-semibold">{t("Belum ada proyek yang ditayangkan di sini.")}</p>
        <p className="mt-1 text-muted-foreground">{t("Contoh pekerjaan bisa kami kirim lewat WhatsApp.")}</p>
        <WaButton className="mt-4" text={t("Halo Andrean, boleh lihat contoh pekerjaan AndDev?")}>
          {t("Minta contoh pekerjaan")}
        </WaButton>
      </div>
    )
  const single = portfolios.length === 1
  return (
    <div className={single ? undefined : "grid gap-x-8 gap-y-14 md:grid-cols-2"}>
      {portfolios.map((p) => (
        <ProjectCard key={p.slug} project={p} wide={single} />
      ))}
    </div>
  )
}
