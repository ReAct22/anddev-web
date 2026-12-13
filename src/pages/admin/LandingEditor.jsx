import { useEffect, useEffectEvent, useRef, useState } from "react"
import { Link, useNavigate, useParams } from "react-router"
import { Puck, blocksPlugin, outlinePlugin } from "@puckeditor/core"
import "@puckeditor/core/no-external.css"
import "@/landing/puck.css"
import { ArrowLeft, Copy, ExternalLink, Eye, Globe, Settings2 } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { FormField, attempt, firstError } from "@/components/admin/kit"
import { Seo } from "@/components/site/primitives"
import { pageUrl } from "@/config/site"
import { SERVICE_OPTIONS } from "@/data/services"
import { useFetch } from "@/hooks/use-fetch"
import { config } from "@/landing/blocks"
import { landingPageService } from "@/services"

const KAMUS = {
  "header-publish": "Tayangkan",
  "header-undo": "Urungkan",
  "header-redo": "Ulangi",
  "header-toggle-leftsidebar": "Buka atau tutup daftar blok",
  "header-toggle-rightsidebar": "Buka atau tutup panel isian",
  "header-toggle-menubar": "Buka atau tutup menu",
  "action-selectparent": "Pilih induk",
  "action-drag": "Geser",
  "action-duplicate": "Gandakan",
  "action-delete": "Hapus",
  "label-page": "Halaman",
  "label-component": "Blok",
  "outline-empty": "Belum ada blok",
  "outline-item-collapse": "Tutup",
  "outline-item-expand": "Buka",
  "outline-header-title": "Susunan",
  "outline-header-collapseall": "Tutup semua",
  "outline-item-duplicate": "Gandakan",
  "outline-item-delete": "Hapus",
  "drawer-category-collapse": "Tutup {title}",
  "drawer-category-expand": "Buka {title}",
  "drawer-category-other": "Lainnya",
  "canvas-noconfig": "Blok {type} tidak dikenal",
  "field-readonly": "Tidak bisa diubah",
  "field-arrayitem-summary": "Item {index}",
  "field-arrayitem-duplicate": "Gandakan",
  "field-arrayitem-delete": "Hapus",
  "viewport-zoom-in": "Perbesar",
  "viewport-zoom-out": "Perkecil",
  "viewport-zoom-auto": "{zoom}%",
  "viewport-toggle-menu": "Pilihan ukuran layar",
  "viewport-switch": "Lihat ukuran {label}",
  "viewport-switch-default": "Ganti ukuran layar",
  "plugin-blocks": "Blok",
  "plugin-outline": "Susunan",
  "plugin-fields": "Isian",
  "plugin-components": "Blok",
  "layout-maximize": "perbesar",
  "layout-minimize": "perkecil",
  "loader-loading": "memuat",
}
const LAYAR = [
  { width: 375, height: "auto", label: "HP", icon: "Smartphone" },
  { width: 768, height: "auto", label: "tablet", icon: "Tablet" },
  { width: 1280, height: "auto", label: "desktop", icon: "Monitor" },
]
const PLUGINS = [{ ...blocksPlugin(), label: "Blok" }, { ...outlinePlugin(), label: "Susunan" }]

const salin = (teks, pesan) =>
  navigator.clipboard.writeText(teks).then(
    () => toast.success(pesan),
    () => toast.error("Browser menolak menyalin. Salin alamatnya secara manual."),
  )

export default function LandingEditor() {
  const { id } = useParams()
  const { data, loading, error, reload } = useFetch(() => landingPageService.get(id), [id])
  if (loading)
    return (
      <div className="grid min-h-svh place-items-center text-sm text-muted-foreground" role="status">
        Memuat editor…
      </div>
    )
  if (error)
    return (
      <div className="grid min-h-svh place-items-center p-6 text-center">
        <div className="space-y-4">
          <h1 className="text-xl font-semibold">{error.status === 404 ? "Halaman ini tidak ditemukan" : "Editor belum bisa dibuka"}</h1>
          <p className="text-sm text-muted-foreground">{error.status === 404 ? "Mungkin sudah dihapus." : error.message}</p>
          <div className="flex justify-center gap-2">
            {error.status !== 404 && <Button onClick={reload}>Coba lagi</Button>}
            <Button asChild variant="outline">
              <Link to="/admin/pages">Kembali ke daftar halaman</Link>
            </Button>
          </div>
        </div>
      </div>
    )
  return <Editor key={data.id} awal={data} />
}

const INFO = { tersimpan: "Tersimpan", menyimpan: "Menyimpan…" }

function Editor({ awal }) {
  const navigate = useNavigate()
  const [hal, setHal] = useState(awal)
  const [info, setInfo] = useState("tersimpan") // tersimpan | menyimpan | gagal
  const [dialog, setDialog] = useState("") // "" | tayang | atur
  const [sibuk, setSibuk] = useState(false)
  const belum = useRef(null) // draf yang belum terkirim
  const jalan = useRef(null) // permintaan simpan yang sedang berjalan
  const terakhir = useRef(JSON.stringify(awal.draft))
  const timer = useRef(0)

  /** Kirim draf terbaru. Satu permintaan pada satu waktu supaya draf lama tidak menimpa yang baru. */
  async function simpan() {
    clearTimeout(timer.current)
    while (jalan.current) await jalan.current
    const draft = belum.current
    if (!draft) return true
    belum.current = null
    setInfo("menyimpan")
    jalan.current = landingPageService
      .update(awal.id, { draft })
      .then(
        ({ data }) => {
          terakhir.current = JSON.stringify(draft)
          setHal(data)
          if (!belum.current) setInfo("tersimpan")
          return true
        },
        (err) => {
          belum.current ??= draft
          setInfo("gagal")
          toast.error(`Perubahan belum tersimpan. ${firstError(err)}`, { id: "gagal-simpan" })
          return false
        },
      )
      .finally(() => {
        jalan.current = null
      })
    return jalan.current
  }

  function ubah(data) {
    // Puck juga memanggil onChange tanpa ada isi yang berubah, misalnya saat pertama dibuka
    if (!belum.current && !jalan.current && JSON.stringify(data) === terakhir.current) return
    belum.current = data
    setInfo("menyimpan")
    clearTimeout(timer.current)
    timer.current = setTimeout(simpan, 800)
  }

  const simpanSisa = useEffectEvent(simpan)
  useEffect(() => {
    const tahan = (e) => {
      if (!belum.current && !jalan.current) return
      simpanSisa()
      e.preventDefault() // browser menanyakan dulu sebelum tab ditutup
    }
    const sembunyi = () => document.hidden && simpanSisa()
    window.addEventListener("beforeunload", tahan)
    document.addEventListener("visibilitychange", sembunyi)
    return () => {
      window.removeEventListener("beforeunload", tahan)
      document.removeEventListener("visibilitychange", sembunyi)
    }
  }, [])

  async function aksi(fn, pesan) {
    if (sibuk) return
    setSibuk(true)
    if (await simpan()) {
      const res = await attempt(fn, pesan)
      if (res) {
        setHal(res.data)
        setDialog("")
      }
    }
    setSibuk(false)
  }

  async function keDaftar(e) {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return
    e.preventDefault()
    if (await simpan()) navigate("/admin/pages")
  }

  async function bukaPreview() {
    // Tab dibuka dulu selagi masih dihitung klik pengguna, alamatnya menyusul setelah draf tersimpan
    const tab = window.open("", "_blank")
    await simpan()
    if (tab) tab.location.href = `/p/preview/${hal.preview_token}`
    else toast.error("Browser memblokir tab baru. Izinkan pop-up untuk situs ini.")
  }

  const alamat = pageUrl(`/p/${hal.slug}`)
  // Contoh isian dari template ditulis dalam kurung siku, misalnya [Harga]
  const contoh = [...new Set(JSON.stringify(hal.draft).match(/\[[A-Za-z][^[\]{}"]*\]/g))]
  const berubah = hal.has_unpublished_changes || info !== "tersimpan"

  return (
    <div className="editor-halaman">
      <Seo title={`Edit ${hal.name} · Admin`} noindex />
      <h1 className="sr-only">Edit halaman {hal.name}</h1>
      <Puck
        config={config}
        data={awal.draft}
        headerTitle={hal.name}
        dictionary={KAMUS}
        viewports={LAYAR}
        plugins={PLUGINS}
        onChange={ubah}
        renderHeaderActions={() => (
          <div className="flex items-center gap-2">
            {info === "gagal" ? (
              <Button variant="destructive" size="lg" onClick={simpan}>
                Simpan lagi
              </Button>
            ) : (
              <span role="status" className="text-sm text-muted-foreground max-lg:sr-only">
                {INFO[info]}
              </span>
            )}
            <Button asChild variant="ghost" size="lg">
              <Link to="/admin/pages" onClick={keDaftar}>
                <ArrowLeft /> <span className="max-xl:sr-only">Daftar</span>
              </Link>
            </Button>
            <Button variant="ghost" size="lg" onClick={() => setDialog("atur")}>
              <Settings2 /> <span className="max-xl:sr-only">Pengaturan</span>
            </Button>
            <Button variant="outline" size="lg" onClick={bukaPreview}>
              <Eye /> <span className="max-xl:sr-only">Preview</span>
            </Button>
            <Button size="lg" className="bg-brand text-brand-foreground hover:bg-brand/90" onClick={() => setDialog("tayang")}>
              <Globe /> <span className="max-sm:sr-only">{!hal.is_published ? "Tayangkan" : berubah ? "Tayangkan perubahan" : "Sudah tayang"}</span>
            </Button>
          </div>
        )}
      />

      <Dialog open={dialog === "tayang"} onOpenChange={(o) => !o && setDialog("")}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{!hal.is_published ? "Tayangkan halaman ini?" : berubah ? "Tayangkan perubahan terbaru?" : "Halaman ini sedang tayang"}</DialogTitle>
            <DialogDescription>
              {!hal.is_published
                ? "Setelah tayang, siapa pun yang punya alamatnya bisa membuka halaman ini."
                : berubah
                  ? "Pengunjung masih melihat versi sebelumnya sampai perubahan ini ditayangkan."
                  : "Isinya sama dengan yang ada di editor."}
            </DialogDescription>
          </DialogHeader>
          <p className="rounded-lg bg-muted p-3 text-sm break-all">{alamat}</p>
          {contoh.length > 0 && (
            <p className="text-sm text-destructive">
              Masih ada contoh isian yang belum diganti dan akan terlihat pengunjung: {contoh.slice(0, 4).join(", ")}
              {contoh.length > 4 && ` dan ${contoh.length - 4} lainnya`}.
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            {hal.is_published ? (
              <>
                <Button asChild variant="outline">
                  <a href={`/p/${hal.slug}`} target="_blank" rel="noopener">
                    <ExternalLink /> Buka halaman
                  </a>
                </Button>
                <Button variant="outline" onClick={() => salin(alamat, "Alamat halaman disalin.")}>
                  <Copy /> Salin alamat
                </Button>
              </>
            ) : (
              <Button variant="outline" onClick={() => salin(`${window.location.origin}/p/preview/${hal.preview_token}`, "Link preview disalin.")}>
                <Copy /> Salin link preview
              </Button>
            )}
          </div>
          <DialogFooter>
            {hal.is_published && (
              <Button variant="ghost" className="text-destructive" disabled={sibuk} onClick={() => aksi(() => landingPageService.unpublish(hal.id), "Halaman ditarik dan tidak bisa dibuka pengunjung.")}>
                Tarik dari publik
              </Button>
            )}
            {(!hal.is_published || berubah) && (
              <Button disabled={sibuk} onClick={() => aksi(() => landingPageService.publish(hal.id), "Halaman sudah tayang.")}>
                {hal.is_published ? "Tayangkan perubahan" : "Tayangkan"}
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {dialog === "atur" && <Pengaturan hal={hal} onTutup={() => setDialog("")} onSimpan={setHal} />}
    </div>
  )
}

function Pengaturan({ hal, onTutup, onSimpan }) {
  const [nilai, setNilai] = useState({ name: hal.name, slug: hal.slug, service: hal.service })
  const [galat, setGalat] = useState({})
  const [sibuk, setSibuk] = useState(false)
  const isi = (k) => ({ id: `atur-${k}`, value: nilai[k], onChange: (e) => setNilai({ ...nilai, [k]: e.target.value }), "aria-invalid": !!galat[k] })

  async function simpan(e) {
    e.preventDefault()
    setSibuk(true)
    try {
      const { data } = await landingPageService.update(hal.id, nilai)
      onSimpan(data)
      toast.success("Pengaturan halaman disimpan.")
      onTutup()
    } catch (err) {
      setGalat(err.errors ?? {})
      if (err.status !== 422) toast.error(err.message)
      setSibuk(false)
    }
  }

  return (
    <Dialog open onOpenChange={(o) => !o && onTutup()}>
      <DialogContent>
        <form className="min-w-0 space-y-5" onSubmit={simpan}>
          <DialogHeader>
            <DialogTitle>Pengaturan halaman</DialogTitle>
            <DialogDescription>Judul tab, deskripsi pencarian, dan tema diatur di panel isian editor.</DialogDescription>
          </DialogHeader>
          <FormField id="atur-name" label="Nama halaman" required error={galat.name?.[0]} hint="Hanya terlihat di admin dan Pesan Masuk.">
            <Input {...isi("name")} required minLength={2} maxLength={100} />
          </FormField>
          <FormField
            id="atur-slug"
            label="Alamat"
            required
            error={galat.slug?.[0]}
            hint={hal.is_published ? "Halaman sedang tayang. Kalau diganti, link lama tidak bisa dibuka lagi." : "Huruf kecil, angka, dan tanda hubung. Contoh: promo-website"}
          >
            <Input {...isi("slug")} required maxLength={80} />
          </FormField>
          <FormField id="atur-service" label="Layanan" error={galat.service?.[0]} hint="Dicatat pada setiap pesan dari form halaman ini.">
            <Select value={nilai.service} onValueChange={(service) => setNilai({ ...nilai, service })}>
              <SelectTrigger id="atur-service" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SERVICE_OPTIONS.map((o) => (
                  <SelectItem key={o.value} value={o.value}>
                    {o.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onTutup}>
              Batal
            </Button>
            <Button type="submit" disabled={sibuk}>
              Simpan pengaturan
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
