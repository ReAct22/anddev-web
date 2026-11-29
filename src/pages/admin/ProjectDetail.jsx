import { useRef, useState } from "react"
import { Link, useParams } from "react-router"
import { toast } from "sonner"
import { Pencil, Upload, FileText, Trash2, Copy, RefreshCw, ExternalLink, CircleCheck, Circle, Receipt } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Skeleton } from "@/components/ui/skeleton"
import { Switch } from "@/components/ui/switch"
import { ConfirmDelete, PageHeader, attempt, firstError } from "@/components/admin/kit"
import { StatusBadge } from "@/components/status-badge"
import { useFetch } from "@/hooks/use-fetch"
import { projectService } from "@/services"
import { PROJECT_STATUS } from "@/lib/constants"
import { serviceLabel } from "@/data/services"
import { formatBytes, formatDate, formatRupiah } from "@/lib/format"
import { USE_MOCK } from "@/lib/api"

// Samakan dengan validasi backend (README-API.md 11.1)
const MAX_SIZE = 20 * 1024 * 1024
const ALLOWED_EXT = ["pdf", "png", "jpg", "jpeg", "webp", "gif", "zip", "doc", "docx", "xls", "xlsx", "ppt", "pptx", "txt", "fig", "psd", "ai"]
const ACCEPT = ALLOWED_EXT.map((e) => `.${e}`).join(",")
const extOf = (name) => name.split(".").pop()?.toLowerCase() ?? ""
// Signed URL file berumur 30 menit: muat ulang detail tiap 25 menit selama halaman terbuka
const URL_REFRESH_MS = 25 * 60 * 1000

export default function ProjectDetail() {
  const { id } = useParams()
  const { data: p, loading, error, reload, setData } = useFetch(() => projectService.get(id), [id], { refreshMs: USE_MOCK ? 0 : URL_REFRESH_MS })
  const fileInput = useRef(null)
  const [uploading, setUploading] = useState(false)
  const [dragging, setDragging] = useState(false)

  if (loading && !p) return <Skeleton className="h-96 w-full rounded-xl" />
  if (error) return <p className="text-destructive">{error.status === 404 ? "Proyek tidak ditemukan atau sudah dihapus." : error.message}</p>

  const portalUrl = `${window.location.origin}/portal/${p.portal_token}`

  async function upload(files) {
    const list = [...files]
    if (!list.length) return
    const tooBig = list.find((f) => f.size > MAX_SIZE)
    if (tooBig) return toast.error(`${tooBig.name} lebih dari 20 MB.`)
    const badType = list.find((f) => !ALLOWED_EXT.includes(extOf(f.name)))
    if (badType) return toast.error(`Jenis file ${badType.name} tidak didukung.`)
    setUploading(true)
    let done = 0
    try {
      for (const f of list) {
        await projectService.uploadFile(p.id, f)
        done++
      }
      toast.success(`${done} file diunggah.`)
    } catch (e) {
      toast.error(`${list[done]?.name ?? "File"}: ${firstError(e)}${done ? ` (${done} file lain sudah terunggah)` : ""}`)
    } finally {
      reload()
      setUploading(false)
      if (fileInput.current) fileInput.current.value = ""
    }
  }

  // Optimistis: centang langsung berubah, dikembalikan bila API gagal
  async function toggleMilestone(i) {
    const before = p
    const milestones = p.milestones.map((m, j) => (j === i ? { ...m, done: !m.done } : m))
    setData({ ...p, milestones })
    const res = await attempt(() => projectService.update(p.id, { milestones }))
    if (res?.data) setData(res.data)
    else setData(before)
  }

  async function toggleFile(f, visible_to_client) {
    const res = await attempt(() => projectService.updateFile(p.id, f.id, { visible_to_client }))
    if (res) setData({ ...p, files: p.files.map((x) => (x.id === f.id ? { ...x, ...res.data } : x)) })
  }

  return (
    <>
      <PageHeader
        title={p.title}
        description={`${p.client?.name ?? "Tanpa klien"} · ${serviceLabel(p.service)}`}
        actions={
          <>
            <Button asChild variant="outline">
              <Link to={`/admin/invoices/new?project=${p.id}`}>
                <Receipt /> Buat invoice
              </Link>
            </Button>
            <Button asChild>
              <Link to={`/admin/projects/${p.id}/edit`}>
                <Pencil /> Ubah
              </Link>
            </Button>
          </>
        }
      />
      <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
        <div className="grid content-start gap-4">
          <Card>
            <CardContent className="grid gap-5">
              <div className="flex flex-wrap items-center gap-3">
                <StatusBadge map={PROJECT_STATUS} value={p.status} />
                <span className="text-sm text-muted-foreground">
                  {formatDate(p.start_date)} – {formatDate(p.due_date)}
                </span>
                {p.budget > 0 && <span className="ml-auto text-sm font-medium">{formatRupiah(p.budget)}</span>}
              </div>
              <div>
                <div className="mb-2 flex justify-between text-sm">
                  <span>Progres</span>
                  <strong>{p.progress}%</strong>
                </div>
                <Progress value={p.progress} aria-label="Progres" />
              </div>
              {p.description && <p className="text-sm text-muted-foreground">{p.description}</p>}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>File proyek</CardTitle>
              <CardDescription>Desain, dokumen, atau aset. Maks. 20 MB per file.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4">
              <div
                onDragOver={(e) => {
                  e.preventDefault()
                  setDragging(true)
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => {
                  e.preventDefault()
                  setDragging(false)
                  upload(e.dataTransfer.files)
                }}
                className={`grid place-items-center gap-2 rounded-lg border-2 border-dashed p-6 text-center text-sm transition-colors ${dragging ? "border-brand bg-brand/5" : ""}`}
              >
                <Upload className="size-6 text-muted-foreground" />
                <p>Tarik file ke sini, atau</p>
                <Button type="button" variant="outline" size="sm" disabled={uploading} onClick={() => fileInput.current?.click()}>
                  {uploading ? "Mengunggah…" : "Pilih file"}
                </Button>
                <input ref={fileInput} type="file" multiple hidden accept={ACCEPT} onChange={(e) => upload(e.target.files)} />
                {USE_MOCK && <p className="text-xs text-muted-foreground">Mode demo: hanya nama file yang dicatat, file tidak benar-benar diunggah.</p>}
              </div>
              {p.files?.length > 0 && (
                <ul className="divide-y rounded-lg border">
                  {p.files.map((f) => (
                    <li key={f.id} className="flex flex-wrap items-center gap-3 px-3 py-2 text-sm">
                      <FileText className="size-4 text-muted-foreground" />
                      <a href={f.url} target="_blank" rel="noopener noreferrer" className="min-w-0 flex-1 truncate hover:underline">
                        {f.name}
                      </a>
                      <span className="text-xs text-muted-foreground">
                        {formatBytes(f.size)} · {formatDate(f.created_at)}
                      </span>
                      <label className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Switch
                          size="sm"
                          checked={!!f.visible_to_client}
                          onCheckedChange={(v) => toggleFile(f, v)}
                        />
                        Klien
                      </label>
                      <ConfirmDelete
                        title={`Hapus ${f.name}?`}
                        onConfirm={async () => {
                          await projectService.deleteFile(p.id, f.id)
                          toast.success("File dihapus.")
                          reload()
                        }}
                      >
                        <Button variant="ghost" size="icon-sm" aria-label={`Hapus ${f.name}`} className="text-destructive">
                          <Trash2 />
                        </Button>
                      </ConfirmDelete>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="grid content-start gap-4">
          <Card>
            <CardHeader>
              <CardTitle>Portal klien</CardTitle>
              <CardDescription>Bagikan tautan ini agar klien bisa memantau progres tanpa login.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3">
              <code className="rounded-md bg-muted px-3 py-2 text-xs break-all">{portalUrl}</code>
              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    navigator.clipboard.writeText(portalUrl).then(
                      () => toast.success("Tautan disalin."),
                      () => toast.error("Gagal menyalin. Salin manual dari kotak di atas."),
                    )
                  }}
                >
                  <Copy /> Salin
                </Button>
                <Button asChild size="sm" variant="outline">
                  <a href={portalUrl} target="_blank" rel="noopener">
                    <ExternalLink /> Buka
                  </a>
                </Button>
                <ConfirmDelete
                  title="Buat tautan baru?"
                  description="Tautan lama tidak akan bisa dipakai lagi."
                  onConfirm={async () => {
                    await projectService.regeneratePortal(p.id)
                    toast.success("Tautan baru dibuat.")
                    reload()
                  }}
                >
                  <Button size="sm" variant="ghost">
                    <RefreshCw /> Ganti tautan
                  </Button>
                </ConfirmDelete>
              </div>
              <div className="rounded-lg border p-3 text-sm">
                <div className="font-medium">URL proyek</div>
                {p.url ? (
                  <>
                    <a href={p.url} target="_blank" rel="noopener noreferrer" className="break-all text-brand hover:underline">
                      {p.url}
                    </a>
                    <p className="mt-1 text-xs text-muted-foreground">{p.url_visible ? "Terlihat di portal klien." : "Disembunyikan dari klien."}</p>
                  </>
                ) : (
                  <p className="text-muted-foreground">Belum diisi.</p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Tahapan</CardTitle>
              <CardAction>
                <Button asChild variant="ghost" size="sm">
                  <Link to={`/admin/projects/${p.id}/edit`}>Atur</Link>
                </Button>
              </CardAction>
            </CardHeader>
            <CardContent>
              {p.milestones?.length ? (
                <ul className="grid gap-2">
                  {p.milestones.map((m, i) => (
                    <li key={i}>
                      <button className="flex w-full items-center gap-3 rounded-md p-1 text-left text-sm hover:bg-muted" onClick={() => toggleMilestone(i)}>
                        {m.done ? <CircleCheck className="size-5 text-green-600" /> : <Circle className="size-5 text-muted-foreground" />}
                        <span className={m.done ? "line-through text-muted-foreground" : ""}>{m.title}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground">Belum ada tahapan.</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  )
}
