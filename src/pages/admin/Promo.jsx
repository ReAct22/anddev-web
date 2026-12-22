import { useCallback, useState } from "react"
import { useSearchParams } from "react-router"
import { useForm, useWatch } from "react-hook-form"
import { Check, ChevronLeft, ChevronRight, Copy, Plus, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { ConfirmDelete, ControlledSelect, FilterSelect, FormField, PageHeader, applyServerErrors, attempt, firstError } from "@/components/admin/kit"
import { StatusBadge } from "@/components/status-badge"
import { useFetch } from "@/hooks/use-fetch"
import { toOptions } from "@/lib/constants"
import { formatDate, formatRupiah, toYmd } from "@/lib/format"
import { cn } from "@/lib/utils"
import { promoService } from "@/services"

// Nilai harus sama dengan konstanta di PromoPost dan AdCampaign (API)
const LINI = { service: { label: "Jasa web dan sistem" }, game: { label: "The Fantasy" } }
const FORMAT = {
  "instagram-feed": { label: "Instagram feed" },
  "instagram-reels": { label: "Instagram Reels" },
  "instagram-story": { label: "Instagram Story" },
  facebook: { label: "Facebook" },
  tiktok: { label: "TikTok" },
}
const PLATFORM = { meta: { label: "Meta Ads" }, tiktok: { label: "TikTok Ads" } }
const STATUS_KONTEN = {
  idea: { label: "Ide", tone: "muted" },
  draft: { label: "Draf", tone: "warning" },
  ready: { label: "Siap posting", tone: "brand" },
  published: { label: "Sudah tayang", tone: "success" },
}
/** Hasil yang dihitung berbeda: jasa mencari lead, game mencari kunjungan ke halaman game */
const SATUAN = { service: "lead", game: "kunjungan" }

const HARI = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"]
const bulanFmt = new Intl.DateTimeFormat("id-ID", { month: "long", year: "numeric" })
const hariFmt = new Intl.DateTimeFormat("id-ID", { weekday: "long", day: "numeric", month: "long" })
const lokal = (ymd) => new Date(`${ymd}T00:00:00`)
const hariLagi = (n) => {
  const d = new Date()
  d.setDate(d.getDate() + n)
  return toYmd(d)
}

async function salin(teks) {
  try {
    await navigator.clipboard.writeText(teks)
    toast.success("Caption disalin. Tinggal tempel di aplikasi sosmed.")
  } catch {
    toast.error("Browser menolak akses clipboard. Salin manual dari teksnya.")
  }
}

export default function Promo() {
  const [params, setParams] = useSearchParams()
  const [lini, setLini] = useState("")
  const [form, setForm] = useState(null)
  const [formIklan, setFormIklan] = useState(null)
  const [versi, setVersi] = useState(0) // naik setiap ada perubahan supaya kalender dan iklan dimuat ulang
  const tab = params.get("lihat") === "iklan" ? "iklan" : "konten"
  const segarkan = useCallback(() => setVersi((v) => v + 1), [])

  return (
    <div>
      <PageHeader
        title="Sosmed & Iklan"
        description="Jadwal posting dan uang iklan untuk promosi AndDev sendiri: jasa dan game."
        actions={
          <>
            <FilterSelect value={lini} onChange={setLini} options={toOptions(LINI)} allLabel="Semua lini" className="w-52" />
            {tab === "konten" ? (
              <Button onClick={() => setForm({ line: lini || "service", scheduled_on: toYmd(), format: "instagram-feed", title: "", caption: "", status: "draft" })}>
                <Plus /> Tambah konten
              </Button>
            ) : (
              <Button onClick={() => setFormIklan({ line: lini || "service", name: "", platform: "meta", starts_on: toYmd(), ends_on: hariLagi(7), budget: "", spent: 0, results: 0 })}>
                <Plus /> Tambah kampanye
              </Button>
            )}
          </>
        }
      />
      <Tabs value={tab} onValueChange={(v) => setParams(v === "iklan" ? { lihat: "iklan" } : {})}>
        <TabsList>
          <TabsTrigger value="konten">Kalender konten</TabsTrigger>
          <TabsTrigger value="iklan">Budget iklan</TabsTrigger>
        </TabsList>
        <TabsContent value="konten" className="mt-4">
          <Kalender lini={lini} versi={versi} onBuka={setForm} onBerubah={segarkan} />
        </TabsContent>
        <TabsContent value="iklan" className="mt-4">
          <Iklan lini={lini} versi={versi} onUbah={setFormIklan} onBerubah={segarkan} />
        </TabsContent>
      </Tabs>
      {form && <FormKonten awal={form} onTutup={() => setForm(null)} onBerubah={segarkan} />}
      {formIklan && <FormIklan awal={formIklan} onTutup={() => setFormIklan(null)} onBerubah={segarkan} />}
    </div>
  )
}

function GagalMuat({ error, onRetry }) {
  return (
    <div className="rounded-xl border p-10 text-center text-sm">
      <p className="text-destructive">{error.message}</p>
      <Button variant="outline" size="sm" className="mt-3" onClick={onRetry}>
        Coba lagi
      </Button>
    </div>
  )
}

function Kalender({ lini, versi, onBuka, onBerubah }) {
  const [bulan, setBulan] = useState(() => {
    const d = new Date()
    return new Date(d.getFullYear(), d.getMonth(), 1)
  })
  const [sasaran, setSasaran] = useState(null)
  const geserBulan = (n) => setBulan((b) => new Date(b.getFullYear(), b.getMonth() + n, 1))

  const awal = new Date(bulan)
  awal.setDate(1 - ((bulan.getDay() + 6) % 7))
  const jumlahHari = new Date(bulan.getFullYear(), bulan.getMonth() + 1, 0).getDate()
  const jumlahSel = Math.ceil((((bulan.getDay() + 6) % 7) + jumlahHari) / 7) * 7
  const sel = [...Array(jumlahSel)].map((_, i) => new Date(awal.getFullYear(), awal.getMonth(), awal.getDate() + i))
  const kini = toYmd()
  const dari = toYmd(sel[0])
  const sampai = toYmd(sel.at(-1))

  const isi = useFetch(() => promoService.posts({ from: dari, to: sampai }), [dari, sampai, versi])
  const belum = useFetch(() => promoService.posts({ open_until: hariLagi(3) }), [versi])
  const cocok = (k) => !lini || k.line === lini
  const konten = (isi.data ?? []).filter(cocok)
  const perlu = (belum.data ?? []).filter(cocok)

  async function pindah(id, tgl) {
    const lama = isi.data
    const k = lama?.find((x) => String(x.id) === id)
    if (!k || k.scheduled_on === tgl) return
    isi.setData(lama.map((x) => (x === k ? { ...k, scheduled_on: tgl } : x)))
    if (await attempt(() => promoService.updatePost(k.id, { scheduled_on: tgl }), `"${k.title}" dipindah ke ${formatDate(lokal(tgl))}.`)) onBerubah()
    else isi.setData(lama)
  }

  async function ubahStatus(k, status, pesan, action) {
    if (!(await attempt(() => promoService.updatePost(k.id, { status })))) return
    toast.success(pesan, { action })
    onBerubah()
  }
  const tayang = (k) =>
    ubahStatus(k, "published", `"${k.title}" ditandai sudah tayang.`, { label: "Batalkan", onClick: () => ubahStatus(k, k.status, "Status dikembalikan.") })

  if (isi.error && !isi.data) return <GagalMuat error={isi.error} onRetry={isi.reload} />

  const bulanIni = konten.filter((k) => k.scheduled_on.slice(0, 7) === toYmd(bulan).slice(0, 7))

  return (
    <div className="space-y-6">
      {perlu.length > 0 && (
        <section>
          <h2 className="text-base font-semibold">Perlu dikerjakan sampai 3 hari ke depan ({perlu.length})</h2>
          <ul className="mt-2 divide-y border-y">
            {perlu.map((k) => (
              <li key={k.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3 text-sm">
                <span className={cn("w-24 shrink-0 text-muted-foreground", k.scheduled_on < kini && "font-medium text-destructive")}>{k.scheduled_on < kini ? "Terlewat" : k.scheduled_on === kini ? "Hari ini" : formatDate(lokal(k.scheduled_on))}</span>
                <span className="min-w-0 flex-1 basis-56">
                  <span className="block font-medium">{k.title}</span>
                  <span className="block text-muted-foreground">
                    {LINI[k.line].label}, {FORMAT[k.format].label}
                  </span>
                </span>
                <StatusBadge map={STATUS_KONTEN} value={k.status} />
                {k.status === "ready" ? (
                  <span className="flex flex-wrap gap-2">
                    <Button variant="outline" disabled={!k.caption} onClick={() => salin(k.caption)}>
                      <Copy /> Salin caption
                    </Button>
                    <Button onClick={() => tayang(k)}>
                      <Check /> Sudah tayang
                    </Button>
                  </span>
                ) : (
                  <Button variant="outline" onClick={() => onBuka(k)}>
                    Lengkapi
                  </Button>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section>
        <div className="mb-3 flex items-center gap-2">
          <h2 className="text-base font-semibold">{bulanFmt.format(bulan)}</h2>
          <Button variant="outline" size="icon" className="ml-auto" onClick={() => geserBulan(-1)} aria-label="Bulan sebelumnya"><ChevronLeft /></Button>
          <Button variant="outline" size="icon" onClick={() => geserBulan(1)} aria-label="Bulan berikutnya"><ChevronRight /></Button>
        </div>

        {/* Layar lebar: kalender. Geser kartu untuk ganti tanggal, atau ubah tanggalnya di form. */}
        <div className="overflow-hidden rounded-xl border bg-card max-lg:hidden">
          <div className="grid grid-cols-7 border-b">
            {HARI.map((h) => (
              <div key={h} className="px-2 py-1.5 text-xs text-muted-foreground">{h}</div>
            ))}
          </div>
          <div className="grid grid-cols-7">
            {sel.map((d, i) => {
              const ymd = toYmd(d)
              const luar = d.getMonth() !== bulan.getMonth()
              return (
                <div
                  key={ymd}
                  data-tanggal={ymd}
                  onDragOver={(e) => {
                    e.preventDefault()
                    setSasaran(ymd)
                  }}
                  onDragLeave={() => setSasaran((s) => (s === ymd ? null : s))}
                  onDrop={(e) => {
                    e.preventDefault()
                    setSasaran(null)
                    const id = e.dataTransfer.getData("text/plain")
                    if (id) pindah(id, ymd)
                  }}
                  className={cn("min-h-28 space-y-1 p-1.5", i % 7 && "border-l", i >= 7 && "border-t", luar && "bg-muted/40", sasaran === ymd && "bg-brand/10")}
                >
                  <p className={cn("px-0.5 text-xs", luar && "text-muted-foreground", ymd === kini && "font-bold text-brand")}>{ymd === kini ? `${d.getDate()} hari ini` : d.getDate()}</p>
                  {konten.filter((k) => k.scheduled_on === ymd).map((k) => (
                    <button
                      key={k.id}
                      type="button"
                      draggable
                      onDragStart={(e) => {
                        e.dataTransfer.setData("text/plain", String(k.id))
                        e.dataTransfer.effectAllowed = "move"
                      }}
                      onClick={() => onBuka(k)}
                      className="block w-full space-y-1 rounded-md border bg-background p-1.5 text-left text-xs outline-none hover:border-foreground/30 focus-visible:ring-3 focus-visible:ring-ring/50"
                    >
                      <span className="line-clamp-2 font-medium">{k.title}</span>
                      <span className="block truncate text-muted-foreground">{LINI[k.line].label}, {FORMAT[k.format].label}</span>
                      <StatusBadge map={STATUS_KONTEN} value={k.status} className="max-w-full" />
                    </button>
                  ))}
                </div>
              )
            })}
          </div>
        </div>

        {/* HP dan tablet: daftar per tanggal */}
        <ul className="divide-y border-y lg:hidden">
          {bulanIni.map((k) => (
            <li key={k.id}>
              <button type="button" onClick={() => onBuka(k)} className="w-full space-y-1 py-3 text-left text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
                <span className={cn("block text-muted-foreground", k.scheduled_on === kini && "font-semibold text-brand")}>{hariFmt.format(lokal(k.scheduled_on))}</span>
                <span className="block font-medium">{k.title}</span>
                <span className="flex items-center justify-between gap-2 text-muted-foreground">
                  {LINI[k.line].label}, {FORMAT[k.format].label}
                  <StatusBadge map={STATUS_KONTEN} value={k.status} />
                </span>
              </button>
            </li>
          ))}
        </ul>
        {!bulanIni.length && (isi.loading ? <Skeleton className="mt-3 h-10 w-full lg:hidden" /> : <p className="py-8 text-center text-sm text-muted-foreground">Belum ada konten di bulan ini. Pakai tombol Tambah konten untuk mengisi.</p>)}
      </section>
    </div>
  )
}

/** Bandingkan uang terpakai dengan waktu yang sudah berjalan (tanggal selesai ikut dihitung) */
function laju(k) {
  const kini = toYmd()
  const mulai = lokal(k.starts_on)
  const lama = lokal(k.ends_on) - mulai + 86_400_000
  const waktu = Math.min(100, Math.max(0, ((lokal(kini) - mulai) / lama) * 100))
  const uang = (k.spent / k.budget) * 100
  const beda = uang - waktu
  const kondisi = kini > k.ends_on ? "selesai" : kini < k.starts_on ? "nanti" : beda > 15 ? "cepat" : beda < -15 ? "lambat" : "sesuai"
  return { waktu, uang, kondisi }
}
const KONDISI = {
  cepat: { label: "Terlalu cepat habis", tone: "danger" },
  lambat: { label: "Kurang tersalur", tone: "warning" },
  sesuai: { label: "Sesuai jadwal", tone: "success" },
  nanti: { label: "Belum mulai", tone: "muted" },
  selesai: { label: "Selesai", tone: "muted" },
}
const URUTAN = Object.keys(KONDISI)

/** Bagian kampanye yang jatuh di bulan ini, dihitung rata per hari */
function porsiBulanIni(k) {
  const d = new Date()
  const awal = new Date(d.getFullYear(), d.getMonth(), 1)
  const akhir = new Date(d.getFullYear(), d.getMonth() + 1, 1)
  const mulai = lokal(k.starts_on)
  const selesai = new Date(lokal(k.ends_on).getTime() + 86_400_000)
  const irisan = Math.max(0, Math.min(akhir, selesai) - Math.max(awal, mulai))
  return (k.budget * irisan) / (selesai - mulai)
}

function Iklan({ lini, versi, onUbah, onBerubah }) {
  const { data, error, reload } = useFetch(promoService.campaigns, [versi])
  if (!data) return error ? <GagalMuat error={error} onRetry={reload} /> : <Skeleton className="h-48 w-full" />

  const semua = data.campaigns
  const batas = data.monthly_limit
  const urut = semua.filter((k) => !lini || k.line === lini).sort((a, b) => URUTAN.indexOf(laju(a).kondisi) - URUTAN.indexOf(laju(b).kondisi))
  const rencana = Math.round(semua.reduce((n, k) => n + porsiBulanIni(k), 0))
  const sisa = batas - rencana

  return (
    <div className="space-y-10">
      <section className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
        <div>
          <h2 className="text-base font-semibold">
            {batas == null ? `Dijatah bulan ini: ${formatRupiah(rencana)}` : sisa >= 0 ? `Masih bisa dipakai bulan ini: ${formatRupiah(sisa)}` : `Lewat batas bulan ini: ${formatRupiah(-sisa)}`}
          </h2>
          <p className={cn("mt-1 text-sm", batas != null && sisa < 0 ? "text-destructive" : "text-muted-foreground")}>
            {batas == null ? "Isi batas bulanan supaya kelihatan berapa yang masih bisa dipakai." : `${formatRupiah(rencana)} sudah dijatah untuk kampanye jasa dan game, dari batas ${formatRupiah(batas)}.`}
          </p>
        </div>
        <FormBatas key={batas} batas={batas} onBerubah={onBerubah} />
      </section>

      <section>
        <h2 className="text-base font-semibold">Kampanye</h2>
        <p className="mt-1 text-sm text-muted-foreground">Garis tegak menandai posisi hari ini. Kalau isi batang jauh melewati garis, budget habis sebelum waktunya.</p>
        <ul className="mt-4 divide-y border-y">
          {urut.map((k) => {
            const l = laju(k)
            const satuan = SATUAN[k.line]
            return (
              <li key={k.id} className="grid gap-x-8 gap-y-4 py-5 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1.4fr)_auto] xl:items-center">
                <div>
                  <p className="flex flex-wrap items-center gap-2 font-medium">
                    {k.name} <StatusBadge map={KONDISI} value={l.kondisi} />
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {LINI[k.line].label}, {PLATFORM[k.platform].label}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {formatDate(lokal(k.starts_on))} sampai {formatDate(lokal(k.ends_on))}
                  </p>
                </div>
                <div>
                  <p className="mb-1.5 flex flex-wrap justify-between gap-x-4 text-sm">
                    <span>
                      <strong className="font-semibold">{formatRupiah(k.spent)}</strong> dari {formatRupiah(k.budget)}
                    </span>
                    <span className="text-muted-foreground">
                      {k.results} {satuan}, {k.results ? `${formatRupiah(k.spent / k.results)} per ${satuan}` : "biaya per hasil belum ada"}
                    </span>
                  </p>
                  <div className="relative h-3 rounded-sm bg-muted" role="img" aria-label={`${Math.round(l.uang)}% budget terpakai, ${Math.round(l.waktu)}% waktu berjalan`}>
                    <div className={cn("h-full rounded-sm", l.kondisi === "cepat" ? "bg-destructive" : "bg-foreground/60")} style={{ width: `${Math.min(100, l.uang)}%` }} />
                    <div className="absolute -inset-y-1 w-0.5 bg-foreground ring-2 ring-background" style={{ left: `${l.waktu}%` }} />
                  </div>
                  <p className="mt-1.5 text-xs text-muted-foreground">
                    {Math.round(l.uang)}% budget terpakai, {Math.round(l.waktu)}% waktu berjalan
                  </p>
                </div>
                <Button variant="outline" className="justify-self-start" onClick={() => onUbah(k)}>
                  Catat angka
                </Button>
              </li>
            )
          })}
        </ul>
        {!urut.length && <p className="py-8 text-center text-sm text-muted-foreground">Belum ada kampanye. Pakai tombol Tambah kampanye untuk mencatat yang pertama.</p>}
      </section>
    </div>
  )
}

function FormBatas({ batas, onBerubah }) {
  const [isi, setIsi] = useState(batas ?? "")
  const [menyimpan, setMenyimpan] = useState(false)
  return (
    <form
      className="flex items-end gap-2"
      onSubmit={async (e) => {
        e.preventDefault()
        setMenyimpan(true)
        const ok = await attempt(() => promoService.setLimit(isi === "" ? null : Number(isi)), "Batas bulanan disimpan.")
        setMenyimpan(false)
        if (ok) onBerubah()
      }}
    >
      <FormField id="batas" label="Batas iklan per bulan (Rp)">
        <Input id="batas" type="number" inputMode="numeric" min={0} value={isi} onChange={(e) => setIsi(e.target.value)} className="w-44" />
      </FormField>
      <Button type="submit" variant="outline" disabled={menyimpan}>
        Simpan batas
      </Button>
    </form>
  )
}

/** Kerangka form tambah/ubah: menyimpan, menampilkan error API di isiannya, dan menghapus. */
function DialogForm({ judul, keterangan, form, simpan, hapus, namaHapus, pesan, onTutup, onBerubah, aksi, children }) {
  const { handleSubmit, setError, formState } = form
  async function submit(v) {
    try {
      await simpan(v)
      toast.success(pesan)
      onBerubah()
      onTutup()
    } catch (err) {
      if (!applyServerErrors(err, setError)) toast.error(firstError(err))
    }
  }
  return (
    <Dialog open onOpenChange={(o) => !o && onTutup()}>
      <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-xl">
        <form className="space-y-4" onSubmit={handleSubmit(submit)} noValidate>
          <DialogHeader>
            <DialogTitle>{judul}</DialogTitle>
            <DialogDescription>{keterangan}</DialogDescription>
          </DialogHeader>
          {children}
          <DialogFooter>
            {hapus && (
              <ConfirmDelete
                title={`Hapus "${namaHapus}"?`}
                onConfirm={async () => {
                  await hapus()
                  toast.success("Sudah dihapus.")
                  onBerubah()
                  onTutup()
                }}
              >
                <Button type="button" variant="ghost" className="text-destructive sm:mr-auto">
                  <Trash2 /> Hapus
                </Button>
              </ConfirmDelete>
            )}
            {aksi}
            <Button type="submit" disabled={formState.isSubmitting}>
              {formState.isSubmitting ? "Menyimpan…" : "Simpan"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function FormKonten({ awal, onTutup, onBerubah }) {
  const form = useForm({ defaultValues: awal })
  const { register, control, formState } = form
  const { errors } = formState
  const caption = useWatch({ control, name: "caption" })
  return (
    <DialogForm
      judul={awal.id ? "Ubah konten" : "Tambah konten"}
      keterangan="Tandai Siap posting kalau gambar dan caption-nya sudah jadi."
      form={form}
      simpan={(v) => (awal.id ? promoService.updatePost(awal.id, v) : promoService.createPost(v))}
      hapus={awal.id && (() => promoService.removePost(awal.id))}
      namaHapus={awal.title}
      pesan="Konten disimpan."
      onTutup={onTutup}
      onBerubah={onBerubah}
      aksi={
        <Button type="button" variant="outline" disabled={!caption} onClick={() => salin(caption)}>
          <Copy /> Salin caption
        </Button>
      }
    >
      <FormField id="k-title" label="Judul" required error={errors.title?.message}>
        <Input id="k-title" maxLength={150} aria-invalid={!!errors.title} {...register("title", { validate: (v) => !!v.trim() || "Isi judul kontennya dulu." })} />
      </FormField>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField id="k-line" label="Untuk" error={errors.line?.message}>
          <ControlledSelect control={control} name="line" id="k-line" options={toOptions(LINI)} />
        </FormField>
        <FormField id="k-format" label="Format" error={errors.format?.message}>
          <ControlledSelect control={control} name="format" id="k-format" options={toOptions(FORMAT)} />
        </FormField>
        <FormField id="k-tgl" label="Tanggal tayang" required error={errors.scheduled_on?.message}>
          <Input id="k-tgl" type="date" aria-invalid={!!errors.scheduled_on} {...register("scheduled_on", { required: "Isi tanggal tayangnya." })} />
        </FormField>
        <FormField id="k-status" label="Status" error={errors.status?.message}>
          <ControlledSelect control={control} name="status" id="k-status" options={toOptions(STATUS_KONTEN)} />
        </FormField>
      </div>
      <FormField id="k-caption" label="Caption" error={errors.caption?.message} hint={`${caption.length} karakter`}>
        <Textarea id="k-caption" rows={4} maxLength={5000} {...register("caption")} />
      </FormField>
    </DialogForm>
  )
}

function FormIklan({ awal, onTutup, onBerubah }) {
  const form = useForm({ defaultValues: awal })
  const { register, control, formState } = form
  const { errors } = formState
  const line = useWatch({ control, name: "line" })
  const angka = (n, label, min) => (
    <FormField id={`i-${n}`} label={label} required error={errors[n]?.message}>
      <Input id={`i-${n}`} type="number" inputMode="numeric" min={min} aria-invalid={!!errors[n]} {...register(n, { required: "Isi angkanya.", min: { value: min, message: `Minimal ${min}.` } })} />
    </FormField>
  )
  return (
    <DialogForm
      judul={awal.id ? "Catat angka kampanye" : "Tambah kampanye"}
      keterangan="Salin angkanya dari Ads Manager. Cukup seminggu sekali."
      form={form}
      simpan={(v) => {
        const isi = { ...v, budget: Number(v.budget), spent: Number(v.spent), results: Number(v.results) }
        return awal.id ? promoService.updateCampaign(awal.id, isi) : promoService.createCampaign(isi)
      }}
      hapus={awal.id && (() => promoService.removeCampaign(awal.id))}
      namaHapus={awal.name}
      pesan="Kampanye disimpan."
      onTutup={onTutup}
      onBerubah={onBerubah}
      aksi={
        <Button type="button" variant="outline" onClick={onTutup}>
          Batal
        </Button>
      }
    >
      <FormField id="i-name" label="Nama kampanye" required error={errors.name?.message}>
        <Input id="i-name" maxLength={150} aria-invalid={!!errors.name} {...register("name", { validate: (v) => !!v.trim() || "Isi nama kampanyenya." })} />
      </FormField>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField id="i-line" label="Untuk" error={errors.line?.message}>
          <ControlledSelect control={control} name="line" id="i-line" options={toOptions(LINI)} />
        </FormField>
        <FormField id="i-platform" label="Platform" error={errors.platform?.message}>
          <ControlledSelect control={control} name="platform" id="i-platform" options={toOptions(PLATFORM)} />
        </FormField>
        <FormField id="i-mulai" label="Mulai" required error={errors.starts_on?.message}>
          <Input id="i-mulai" type="date" aria-invalid={!!errors.starts_on} {...register("starts_on", { required: "Isi tanggal mulai." })} />
        </FormField>
        <FormField id="i-selesai" label="Selesai" required error={errors.ends_on?.message}>
          <Input id="i-selesai" type="date" aria-invalid={!!errors.ends_on} {...register("ends_on", { validate: (v, f) => (!!v && v >= f.starts_on) || "Tanggal selesai tidak boleh sebelum tanggal mulai." })} />
        </FormField>
        {angka("budget", "Budget (Rp)", 1)}
        {angka("spent", "Terpakai (Rp)", 0)}
        {angka("results", line === "game" ? "Kunjungan ke halaman game" : "Lead masuk", 0)}
      </div>
    </DialogForm>
  )
}
