/* eslint-disable react-refresh/only-export-components */
import { isRouteErrorResponse, Link, useRouteError } from "react-router"
import { RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Logo } from "@/components/brand"
import { useT } from "@/lib/bahasa"

// Setelah deploy baru, tab yang masih membuka versi lama meminta chunk JS lama yang sudah tidak ada.
const CHUNK_ERROR = /Failed to fetch dynamically imported module|error loading dynamically imported module|Importing a module script failed|Unable to preload CSS/i
const RELOAD_KEY = "anddev_chunk_reload"

export const isChunkError = (e) => CHUNK_ERROR.test(String(e?.message ?? e ?? ""))

/** Muat ulang sekali untuk mengambil versi terbaru. Penanda di sessionStorage mencegah reload berulang. */
export function reloadForNewVersion() {
  const last = Number(sessionStorage.getItem(RELOAD_KEY) || 0)
  if (Date.now() - last < 10_000) return false
  sessionStorage.setItem(RELOAD_KEY, String(Date.now()))
  window.location.reload()
  return true
}

export default function RouteError() {
  const t = useT()
  const error = useRouteError()
  const chunk = isChunkError(error)
  const reloading = chunk && reloadForNewVersion()

  if (reloading) return <div className="grid min-h-svh place-items-center text-sm text-muted-foreground">{t("Memuat versi terbaru…")}</div>

  const notFound = isRouteErrorResponse(error) && error.status === 404
  return (
    <div className="grid min-h-svh place-items-center bg-muted/40 p-6 text-center">
      <div className="max-w-md space-y-5">
        <div className="flex justify-center">
          <Logo />
        </div>
        <h1 className="font-heading text-2xl font-bold">
          {chunk ? t("Ada versi baru situs ini") : notFound ? t("Halaman tidak ditemukan") : t("Terjadi kesalahan")}
        </h1>
        <p className="text-sm text-muted-foreground">
          {chunk
            ? t("Halaman ini dibuka sebelum pembaruan terakhir. Muat ulang untuk memakai versi terbaru.")
            : t("Coba muat ulang halaman. Bila masih terjadi, kembali ke beranda.")}
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Button onClick={() => window.location.reload()}>
            <RefreshCw /> {t("Muat ulang")}
          </Button>
          <Button asChild variant="outline">
            <Link to="/">{t("Ke beranda")}</Link>
          </Button>
        </div>
        {import.meta.env.DEV && !notFound && <pre className="overflow-auto rounded-md bg-muted p-3 text-left text-xs">{String(error?.stack || error?.message || error)}</pre>}
      </div>
    </div>
  )
}
