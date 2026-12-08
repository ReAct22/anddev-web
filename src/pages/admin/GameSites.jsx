import { useEffect, useRef, useState } from "react"
import { Copy, ExternalLink, FileArchive, Globe, Plus, RefreshCw, Trash2, Upload } from "lucide-react"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { Switch } from "@/components/ui/switch"
import { FormField, PageHeader } from "@/components/admin/kit"
import { formatBytes } from "@/lib/format"
import { gameSiteService } from "@/services"

const EMPTY_FORM = { name: "", slug: "", is_published: true, archive: null }

export default function GameSites() {
  const [sites, setSites] = useState([])
  const [loading, setLoading] = useState(true)
  const [dialog, setDialog] = useState({ open: false, editing: null, form: EMPTY_FORM, saving: false })
  const fileRef = useRef(null)

  async function load() {
    try {
      const res = await gameSiteService.list()
      setSites(res?.data || [])
    } catch (e) {
      toast.error(e.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  function openCreate() {
    setDialog({ open: true, editing: null, form: EMPTY_FORM, saving: false })
  }

  function openEdit(site) {
    setDialog({
      open: true,
      editing: site,
      form: { name: site.name, slug: site.slug, is_published: site.is_published, archive: null },
      saving: false,
    })
  }

  async function onSubmit(e) {
    e.preventDefault()
    if (!dialog.form.name.trim()) return toast.error("Nama game wajib diisi.")
    if (!dialog.editing && !dialog.form.archive) return toast.error("Pilih file .zip atau .html terlebih dahulu.")

    setDialog((s) => ({ ...s, saving: true }))
    try {
      if (dialog.editing) {
        await gameSiteService.update(dialog.editing.id, dialog.form)
        toast.success("Landing page diperbarui & langsung live.")
      } else {
        await gameSiteService.create(dialog.form)
        toast.success("Landing page diunggah & langsung live.")
      }
      setDialog({ open: false, editing: null, form: EMPTY_FORM, saving: false })
      await load()
    } catch (err) {
      toast.error(err.message)
      setDialog((s) => ({ ...s, saving: false }))
    }
  }

  async function togglePublish(site) {
    try {
      const res = await gameSiteService.update(site.id, { is_published: !site.is_published })
      setSites((prev) => prev.map((s) => (s.id === site.id ? res.data : s)))
      toast.success(res.data.is_published ? "Landing page dipublikasikan." : "Landing page disembunyikan.")
    } catch (err) {
      toast.error(err.message)
    }
  }

  async function remove(site) {
    if (!window.confirm(`Hapus landing page "${site.name}" beserta semua filenya?`)) return
    try {
      await gameSiteService.remove(site.id)
      setSites((prev) => prev.filter((s) => s.id !== site.id))
      toast.success("Landing page dihapus.")
    } catch (err) {
      toast.error(err.message)
    }
  }

  function copyUrl(url) {
    navigator.clipboard?.writeText(url)
    toast.success("URL disalin.")
  }

  if (loading) return <Skeleton className="h-80 max-w-4xl rounded-xl" />

  return (
    <div className="space-y-6">
      <PageHeader
        title="Landing Page Game"
        description="Upload file .zip atau .html langsung tanpa server tambahan atau GitHub. Perubahan langsung live seketika."
        actions={
          <Button onClick={openCreate}>
            <Plus /> Upload Landing Page
          </Button>
        }
      />

      {sites.length === 0 ? (
        <Card className="max-w-3xl">
          <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
            <Globe className="size-10 text-muted-foreground" />
            <div>
              <p className="font-medium">Belum ada landing page game</p>
              <p className="text-sm text-muted-foreground">Upload file .zip (berisi index.html, CSS, JS, gambar) atau 1 file .html.</p>
            </div>
            <Button onClick={openCreate}>
              <Upload /> Upload ZIP / HTML
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {sites.map((site) => (
            <Card key={site.id}>
              <CardHeader className="flex flex-row items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <CardTitle className="truncate text-base">{site.name}</CardTitle>
                    <Badge variant={site.is_published ? "default" : "secondary"}>{site.is_published ? "Live" : "Nonaktif"}</Badge>
                  </div>
                  <CardDescription className="mt-1 truncate font-mono text-xs">{site.url}</CardDescription>
                </div>
                <Switch checked={site.is_published} onCheckedChange={() => togglePublish(site)} aria-label="Status publikasi" />
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                  <span>Slug: /{site.slug}/</span>
                  <span>·</span>
                  <span>{site.file_count} file</span>
                  <span>·</span>
                  <span>{formatBytes(site.total_bytes)}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {site.is_published && (
                    <Button asChild size="sm" variant="outline">
                      <a href={site.url} target="_blank" rel="noopener noreferrer">
                        <ExternalLink /> Buka
                      </a>
                    </Button>
                  )}
                  <Button size="sm" variant="outline" onClick={() => copyUrl(site.url)}>
                    <Copy /> Salin URL
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => openEdit(site)}>
                    <RefreshCw /> Update ZIP / Info
                  </Button>
                  <Button size="sm" variant="ghost" className="text-destructive" onClick={() => remove(site)}>
                    <Trash2 /> Hapus
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={dialog.open} onOpenChange={(open) => !open && setDialog((s) => ({ ...s, open: false }))}>
        <DialogContent>
          <form onSubmit={onSubmit} className="space-y-4">
            <DialogHeader>
              <DialogTitle>{dialog.editing ? "Update Landing Page" : "Upload Landing Page Baru"}</DialogTitle>
              <DialogDescription>
                Upload file <strong>.zip</strong> (berisi <code>index.html</code> dan aset) atau 1 file <strong>.html</strong>. Maksimal 20 MB.
              </DialogDescription>
            </DialogHeader>

            <FormField id="gs-name" label="Nama Game" required>
              <Input
                id="gs-name"
                placeholder="Mis. Shadow Dungeon"
                value={dialog.form.name}
                onChange={(e) => setDialog((s) => ({ ...s, form: { ...s.form, name: e.target.value } }))}
              />
            </FormField>

            <FormField id="gs-slug" label="Slug URL (opsional)" hint="Kosongkan agar dibuat otomatis dari nama. URL: /g/{slug}/">
              <Input
                id="gs-slug"
                placeholder="shadow-dungeon"
                value={dialog.form.slug}
                onChange={(e) => setDialog((s) => ({ ...s, form: { ...s.form, slug: e.target.value } }))}
              />
            </FormField>

            <FormField id="gs-file" label={dialog.editing ? "Ganti file .zip / .html (opsional)" : "File .zip / .html"} required={!dialog.editing}>
              <div className="flex items-center gap-2">
                <Button type="button" variant="outline" onClick={() => fileRef.current?.click()}>
                  <FileArchive /> {dialog.form.archive ? dialog.form.archive.name : "Pilih file .zip atau .html"}
                </Button>
                {dialog.form.archive && (
                  <span className="text-xs text-muted-foreground">{formatBytes(dialog.form.archive.size)}</span>
                )}
              </div>
              <input
                ref={fileRef}
                type="file"
                accept=".zip,.html,.htm,application/zip,text/html"
                hidden
                onChange={(e) => setDialog((s) => ({ ...s, form: { ...s.form, archive: e.target.files?.[0] || null } }))}
              />
            </FormField>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialog((s) => ({ ...s, open: false }))}>
                Batal
              </Button>
              <Button type="submit" disabled={dialog.saving}>
                {dialog.saving ? "Mengunggah..." : dialog.editing ? "Simpan Perubahan" : "Upload & Live"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
