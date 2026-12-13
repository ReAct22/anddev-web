import { useState } from "react"
import { Link, useNavigate } from "react-router"
import { Render } from "@puckeditor/core/rsc"
import { ExternalLink, Pencil, Plus, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { ConfirmDelete, FormField, PageHeader, Pager, attempt } from "@/components/admin/kit"
import { StatusBadge } from "@/components/status-badge"
import { useFetch } from "@/hooks/use-fetch"
import { config } from "@/landing/blocks"
import { TEMPLATE } from "@/landing/templates"
import { LANDING_STATUS, landingStatus } from "@/lib/constants"
import { timeAgo } from "@/lib/format"
import { cn } from "@/lib/utils"
import { landingPageService } from "@/services"

const DATA_TEMPLATE = Object.fromEntries(Object.entries(TEMPLATE).map(([id, t]) => [id, t.data()]))

/** Halaman aslinya yang dikecilkan, bukan gambar terpisah yang bisa basi */
function Kecil({ data, className }) {
  return (
    <div className={cn("relative h-48 overflow-hidden bg-muted", className)} inert aria-hidden="true">
      <div className="absolute top-0 left-0 w-[1200px] origin-top-left scale-[0.32]">
        <Render config={config} data={data} />
      </div>
    </div>
  )
}

export default function LandingPages() {
  const navigate = useNavigate()
  const [page, setPage] = useState(1)
  const [buat, setBuat] = useState(false)
  const { data, meta, loading, error, reload } = useFetch(() => landingPageService.list({ page }), [page])

  async function buatHalaman(name, id) {
    const draft = TEMPLATE[id].data()
    draft.root.props.title = name
    const res = await attempt(() => landingPageService.create({ name, service: TEMPLATE[id].service, draft }))
    if (res) navigate(`/admin/pages/${res.data.id}`)
  }

  async function hapus(h) {
    await landingPageService.remove(h.id)
    toast.success("Halaman dihapus.")
    if (data.length === 1 && page > 1) setPage(page - 1)
    else reload()
  }

  return (
    <div>
      <PageHeader
        title="Landing Page Builder"
        description="Halaman promosi yang disusun dari blok. Pesan dari formnya masuk ke Pesan Masuk."
        actions={
          <Button onClick={() => setBuat(true)}>
            <Plus /> Buat halaman
          </Button>
        }
      />

      {loading && !data && (
        <div className="space-y-5" role="status" aria-label="Memuat daftar halaman">
          <Skeleton className="h-48 w-full" />
          <Skeleton className="h-48 w-full" />
        </div>
      )}
      {error && (
        <div className="rounded-xl border p-10 text-center text-sm">
          <p className="text-destructive">{error.message}</p>
          <Button variant="outline" size="sm" className="mt-3" onClick={reload}>
            Coba lagi
          </Button>
        </div>
      )}
      {!error && data?.length === 0 && <p className="rounded-xl border p-10 text-center text-sm text-muted-foreground">Belum ada halaman. Pilih Buat halaman untuk mulai dari template.</p>}
      {!error && data?.length > 0 && (
        <>
          <ul className="divide-y border-y">
            {data.map((h) => (
              <li key={h.id} className="flex flex-wrap items-center gap-x-6 gap-y-4 py-5">
                <Kecil data={h.draft} className="w-full max-w-[384px] rounded-lg border" />
                <div className="min-w-0 flex-1 basis-64 space-y-3">
                  <div>
                    <h2 className="flex flex-wrap items-center gap-2 text-lg font-semibold">
                      {h.name} <StatusBadge map={LANDING_STATUS} value={landingStatus(h)} />
                    </h2>
                    <p className="mt-1 text-sm break-words text-muted-foreground">
                      /p/{h.slug}, diubah {timeAgo(h.updated_at)}, {h.inquiries_count ? `${h.inquiries_count} pesan masuk` : "belum ada pesan"}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button asChild>
                      <Link to={`/admin/pages/${h.id}`}>
                        <Pencil /> Edit halaman
                      </Link>
                    </Button>
                    <Button asChild variant="outline">
                      <a href={h.is_published ? `/p/${h.slug}` : `/p/preview/${h.preview_token}`} target="_blank" rel="noopener">
                        <ExternalLink /> {h.is_published ? "Buka halaman" : "Preview"}
                      </a>
                    </Button>
                    <ConfirmDelete
                      title={`Hapus halaman ${h.name}?`}
                      description="Halaman dihapus permanen dan alamatnya tidak bisa dibuka lagi. Pesan yang sudah masuk tetap ada."
                      onConfirm={() => hapus(h)}
                    >
                      <Button variant="ghost" className="text-destructive">
                        <Trash2 /> Hapus
                      </Button>
                    </ConfirmDelete>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          {meta?.last_page > 1 && <Pager meta={meta} onPage={setPage} />}
        </>
      )}

      {buat && <BuatHalaman onTutup={() => setBuat(false)} onBuat={buatHalaman} />}
    </div>
  )
}

function BuatHalaman({ onTutup, onBuat }) {
  const [nama, setNama] = useState("")
  const [template, setTemplate] = useState("jasa")
  const [galat, setGalat] = useState("")
  const [sibuk, setSibuk] = useState(false)
  return (
    <Dialog open onOpenChange={(o) => !o && onTutup()}>
      <DialogContent className="max-h-[92svh] overflow-y-auto sm:max-w-3xl">
        <form
          id="buat-halaman"
          className="min-w-0 space-y-5"
          onSubmit={async (e) => {
            e.preventDefault()
            if (sibuk) return
            if (nama.trim().length < 2) return setGalat("Isi nama halaman, minimal 2 huruf.")
            setSibuk(true)
            await onBuat(nama.trim(), template)
            setSibuk(false)
          }}
        >
          <DialogHeader>
            <DialogTitle>Buat halaman</DialogTitle>
            <DialogDescription>Template hanya titik awal. Semua blok, warna, dan tulisan bisa diganti di editor.</DialogDescription>
          </DialogHeader>
          <FormField id="hal-nama" label="Nama halaman" required error={galat} hint="Alamat halaman dibuat dari nama ini dan bisa diganti nanti.">
            <Input id="hal-nama" value={nama} maxLength={100} onChange={(e) => setNama(e.target.value)} placeholder="Contoh: Promo website UMKM" aria-invalid={!!galat} />
          </FormField>
        </form>
        {/* Di luar <form>: gambar kecil template ikut merender form aslinya, dan form tidak boleh bersarang */}
        <div className="min-w-0 space-y-5">
          <fieldset className="min-w-0">
            <legend className="mb-2 text-sm font-medium">Mulai dari</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {Object.entries(TEMPLATE).map(([id, t]) => (
                // htmlFor wajib: gambar kecilnya berisi form, jadi tanpa ini label memilih kolom form itu
                <label key={id} htmlFor={`template-${id}`} className="cursor-pointer overflow-hidden rounded-lg border has-checked:border-brand has-checked:ring-1 has-checked:ring-brand has-focus-visible:ring-3">
                  {id !== "kosong" && <Kecil data={DATA_TEMPLATE[id]} className="h-36 border-b" />}
                  <span className="flex items-start gap-2.5 p-3 text-sm">
                    <input id={`template-${id}`} type="radio" name="template" value={id} checked={template === id} onChange={() => setTemplate(id)} className="mt-0.5 size-4 accent-brand" />
                    <span>
                      <span className="block font-medium">{t.label}</span>
                      <span className="text-muted-foreground">{t.isi}</span>
                    </span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onTutup}>
              Batal
            </Button>
            <Button type="submit" form="buat-halaman" disabled={sibuk}>
              {sibuk ? "Membuat…" : "Buka di editor"}
            </Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  )
}
