// Portal klien: klien melihat progres proyeknya lewat tautan unik /portal/:token, tanpa login.
import { useParams } from "react-router"
import { CircleCheck, Circle, ExternalLink, FileText } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Skeleton } from "@/components/ui/skeleton"
import { Logo } from "@/components/brand"
import { Seo } from "@/components/site/primitives"
import { WaButton, ThemeToggle } from "@/components/site/chrome"
import { StatusBadge } from "@/components/status-badge"
import { useFetch } from "@/hooks/use-fetch"
import { publicService } from "@/services"
import { INVOICE_STATUS, PROJECT_STATUS } from "@/lib/constants"
import { formatBytes, formatDate, formatRupiah } from "@/lib/format"
import { USE_MOCK } from "@/lib/api"

// Signed URL file berumur 30 menit: muat ulang data portal tiap 25 menit selama halaman terbuka
const URL_REFRESH_MS = 25 * 60 * 1000

export default function Portal() {
  const { token } = useParams()
  const { data: p, loading, error, reload } = useFetch(() => publicService.portal(token), [token], { refreshMs: USE_MOCK ? 0 : URL_REFRESH_MS })
  // 404 = token salah/diganti/proyek dihapus. Selain itu (jaringan, 429, 5xx) cukup coba lagi.
  const invalid = error?.status === 404

  return (
    <div className="min-h-svh bg-muted/40">
      <Seo title="Portal Klien" noindex />
      <header className="border-b bg-background">
        <div className="container-page flex h-16 items-center justify-between">
          <Logo />
          <ThemeToggle />
        </div>
      </header>
      <main id="main" className="container-page max-w-3xl space-y-6 py-10">
        {loading && <Skeleton className="h-64 w-full rounded-xl" />}
        {error && invalid && (
          <Card>
            <CardContent className="py-10 text-center">
              <h1 className="font-heading text-xl font-semibold">Tautan tidak valid</h1>
              <p className="mt-2 text-sm text-muted-foreground">Tautan portal mungkin sudah diganti. Hubungi AndDev untuk tautan baru.</p>
              <WaButton className="mt-5" text="Halo Andrean, tautan portal proyek saya tidak bisa dibuka." />
            </CardContent>
          </Card>
        )}
        {error && !invalid && (
          <Card>
            <CardContent className="py-10 text-center">
              <h1 className="font-heading text-xl font-semibold">Portal belum bisa dimuat</h1>
              <p className="mt-2 text-sm text-muted-foreground">{error.message}</p>
              <Button className="mt-5" variant="outline" onClick={reload}>
                Coba lagi
              </Button>
            </CardContent>
          </Card>
        )}
        {p && (
          <>
            <div>
              <p className="text-sm text-muted-foreground">Halo, {p.client_name}</p>
              <h1 className="mt-1 font-heading text-3xl font-bold">{p.title}</h1>
              {p.description && <p className="mt-2 whitespace-pre-line text-muted-foreground">{p.description}</p>}
            </div>
            <Card>
              <CardContent className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <StatusBadge map={PROJECT_STATUS} value={p.status} />
                  <span className="text-sm text-muted-foreground">
                    {formatDate(p.start_date)} – {formatDate(p.due_date)}
                  </span>
                </div>
                <div>
                  <div className="mb-2 flex justify-between text-sm">
                    <span>Progres</span>
                    <strong>{p.progress}%</strong>
                  </div>
                  <Progress value={p.progress} aria-label="Progres proyek" />
                </div>
                {p.url && (
                  <Button asChild variant="outline">
                    <a href={p.url} target="_blank" rel="noopener noreferrer">
                      Buka proyek <ExternalLink />
                    </a>
                  </Button>
                )}
                <p className="text-xs text-muted-foreground">Terakhir diperbarui {formatDate(p.updated_at)}</p>
              </CardContent>
            </Card>

            {p.milestones?.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Tahapan</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3">
                    {p.milestones.map((m, i) => (
                      <li key={i} className="flex items-center gap-3 text-sm">
                        {m.done ? <CircleCheck className="size-5 text-green-600" /> : <Circle className="size-5 text-muted-foreground" />}
                        <span className={m.done ? "" : "text-muted-foreground"}>{m.title}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}

            {p.files?.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>File</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="divide-y">
                    {p.files.map((f) => (
                      <li key={f.id} className="flex items-center gap-3 py-2 text-sm">
                        <FileText className="size-4 text-muted-foreground" />
                        <a href={f.url} className="flex-1 hover:underline" target="_blank" rel="noopener noreferrer">
                          {f.name}
                        </a>
                        <span className="text-muted-foreground">{formatBytes(f.size)}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}

            {p.invoices?.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Tagihan</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="divide-y">
                    {p.invoices.map((inv) => (
                      <li key={inv.number} className="flex flex-wrap items-center gap-3 py-2 text-sm">
                        <span className="flex-1 font-medium">{inv.number}</span>
                        <span className="text-muted-foreground">jatuh tempo {formatDate(inv.due_date)}</span>
                        <span>{formatRupiah(inv.total)}</span>
                        <StatusBadge map={INVOICE_STATUS} value={inv.status} />
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}

            <div className="text-center">
              <WaButton text={`Halo Andrean, saya mau tanya soal proyek ${p.title}.`}>Tanya soal proyek ini</WaButton>
            </div>
          </>
        )}
      </main>
    </div>
  )
}
