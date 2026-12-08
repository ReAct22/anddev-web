import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Stagger, StaggerItem } from "@/components/site/primitives"
import { ProjectCard } from "@/components/site/blocks"
import { WaButton } from "@/components/site/chrome"
import { usePortfolios } from "@/hooks/use-portfolios"

/** Grid studi kasus dari API (GET /public/portfolios). Dipakai juga di Beranda. */
export function PortfolioGrid({ hideWhenEmpty = false }) {
  const { portfolios, loading, error, reload } = usePortfolios()

  if (loading && !portfolios.length)
    return (
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-80 rounded-xl" />
        ))}
      </div>
    )
  if (error)
    return hideWhenEmpty ? null : (
      <Card>
        <CardContent className="py-10 text-center text-sm">
          <p className="text-muted-foreground">{error.message}</p>
          <Button variant="outline" className="mt-4" onClick={reload}>
            Coba lagi
          </Button>
        </CardContent>
      </Card>
    )
  if (!portfolios.length)
    return hideWhenEmpty ? null : (
      <Card>
        <CardContent className="py-10 text-center">
          <p className="font-heading text-lg font-semibold">Showcase game sedang disiapkan</p>
          <p className="mt-2 text-sm text-muted-foreground">Sementara itu, tanyakan langsung demo playable atau proyek game yang pernah kami bangun.</p>
          <WaButton size="default" className="mt-5" text="Halo Andrean, boleh lihat demo atau showcase game AndDev Studio?" />
        </CardContent>
      </Card>
    )
  return (
    <Stagger className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {portfolios.map((p) => (
        <StaggerItem key={p.slug}>
          <ProjectCard project={p} />
        </StaggerItem>
      ))}
    </Stagger>
  )
}
