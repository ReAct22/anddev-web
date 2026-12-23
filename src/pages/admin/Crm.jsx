import { useCallback, useEffect, useRef, useState } from "react"
import { Link, useSearchParams } from "react-router"
import { useForm } from "react-hook-form"
import { ArrowLeft, BellRing, Check, CheckCheck, Clock, ExternalLink, Info, NotebookPen, Pencil, Send, Trash2, UserPlus, X } from "lucide-react"
import { toast } from "sonner"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { ConfirmDelete, ControlledSelect, FilterSelect, FormField, PageHeader, Pager, SearchInput, applyServerErrors, attempt, firstError } from "@/components/admin/kit"
import { StatusBadge } from "@/components/status-badge"
import { SERVICE_OPTIONS, serviceLabel } from "@/data/services"
import { useFetch } from "@/hooks/use-fetch"
import { CLIENT_SOURCES, CRM_STAGE, toOptions } from "@/lib/constants"
import { formatDate, formatRupiah, initials, timeAgo, toYmd } from "@/lib/format"
import { useAuth } from "@/lib/auth"
import { cn } from "@/lib/utils"
import { crmService } from "@/services"

const BALASAN_CEPAT = [
  { label: "Tanya kebutuhan", isi: "Boleh ceritakan dulu usahanya dan sistem atau halaman ini mau dipakai untuk apa, Kak?" },
  { label: "Kirim alur kerja", isi: "Alurnya: diskusi, penawaran tertulis, DP, pengerjaan, revisi, lalu tayang. Kakak bisa pantau progresnya lewat portal." },
]
const JENIS_PESAN = { form: "Dari form website", template: "Pesan template" }

const jamFmt = new Intl.DateTimeFormat("id-ID", { hour: "2-digit", minute: "2-digit" })
const jam = (v) => jamFmt.format(new Date(v))
const sumberLabel = (v) => CLIENT_SOURCES.find((s) => s.value === v)?.label ?? v
const kontakUtama = (k) => (k.phone ? `+${k.phone}` : k.email)

/** Tanggal n hari setelah `dari` (yyyy-mm-dd) */
function tambahHari(n, dari = toYmd()) {
  const d = new Date(`${dari}T00:00:00`)
  d.setDate(d.getDate() + n)
  return toYmd(d)
}

export default function Crm() {
  const [params, setParams] = useSearchParams()
  const [filter, setFilter] = useState({ search: "", stage: "", unanswered: false, page: 1 })
  const [tambah, setTambah] = useState(false)
  const view = params.get("lihat") === "followup" ? "followup" : "chat"
  const id = params.get("id")

  const ringkas = useFetch(crmService.summary, [], { refreshMs: 15_000 })
  const daftar = useFetch(
    () => crmService.list({ ...filter, unanswered: filter.unanswered ? 1 : "", per_page: 50 }),
    [filter.search, filter.stage, filter.unanswered, filter.page],
    { refreshMs: 10_000 },
  )
  const { reload: muatRingkas } = ringkas
  const { reload: muatDaftar } = daftar
  const segarkan = useCallback(() => {
    muatRingkas()
    muatDaftar()
  }, [muatRingkas, muatDaftar])

  const buka = (kontakId) => setParams({ id: String(kontakId) })
  const angka = ringkas.data
  const chatTerbuka = view === "chat" && !!id

  return (
    <div>
      {/* Di HP chat yang terbuka memakai seluruh layar supaya tombol kirimnya selalu terlihat */}
      <div className={cn(chatTerbuka && "max-lg:hidden")}>
        <PageHeader
          title="CRM"
          description={angka ? `${angka.unanswered} orang menunggu balasan, ${angka.follow_up_due} perlu di-follow up hari ini.` : "Percakapan dan jadwal follow-up calon klien."}
          actions={
            <Button onClick={() => setTambah(true)}>
              <UserPlus /> Tambah kontak
            </Button>
          }
        />
      </div>

      <Tabs value={view} onValueChange={(v) => setParams(v === "followup" ? { lihat: "followup" } : {})}>
        <TabsList className={cn(chatTerbuka && "max-lg:hidden")}>
          <TabsTrigger value="chat">Percakapan</TabsTrigger>
          <TabsTrigger value="followup">Follow-up{angka ? ` (${angka.follow_up_due})` : ""}</TabsTrigger>
        </TabsList>

        <TabsContent value="chat" className="mt-2">
          <div className={cn(chatTerbuka ? "max-lg:h-[calc(100svh-7rem)]" : "max-lg:h-[calc(100svh-15rem)] max-lg:min-h-[30rem]", "grid overflow-hidden lg:h-[calc(100svh-15rem)] lg:min-h-[30rem] rounded-xl border bg-card max-lg:grid-cols-[minmax(0,1fr)] lg:grid-cols-[20rem_minmax(0,1fr)] 2xl:grid-cols-[20rem_minmax(0,1fr)_20rem]")}>
            <DaftarChat
              daftar={daftar}
              filter={filter}
              onFilter={(patch) => setFilter((f) => ({ ...f, page: 1, ...patch }))}
              aktifId={id}
              onBuka={buka}
              onTambah={() => setTambah(true)}
              className={cn(id && "max-lg:hidden")}
            />
            {id ? (
              <RuangKontak key={id} id={id} siapWa={!!angka?.whatsapp_ready} onTutup={() => setParams({})} onBerubah={segarkan} />
            ) : (
              <p className="grid place-items-center p-6 text-center text-sm text-muted-foreground max-lg:hidden 2xl:col-span-2">Pilih percakapan di kiri untuk membaca dan membalas.</p>
            )}
          </div>
        </TabsContent>

        <TabsContent value="followup" className="mt-4">
          <FollowUp onBuka={buka} onBerubah={segarkan} />
        </TabsContent>
      </Tabs>

      <FormKontak
        open={tambah}
        onOpenChange={setTambah}
        onSimpan={async (values) => {
          const { data } = await crmService.create(values)
          segarkan()
          buka(data.id)
        }}
      />
    </div>
  )
}

function DaftarChat({ daftar, filter, onFilter, aktifId, onBuka, onTambah, className }) {
  const { data, meta, loading, error, reload } = daftar
  const difilter = filter.search || filter.stage || filter.unanswered
  return (
    <div className={cn("flex min-h-0 flex-col lg:border-r", className)}>
      <div className="grid gap-2 border-b p-3">
        <SearchInput value={filter.search} onChange={(search) => onFilter({ search })} placeholder="Cari nama, nomor, email" />
        <div className="flex gap-2">
          <FilterSelect value={filter.stage} onChange={(stage) => onFilter({ stage })} options={toOptions(CRM_STAGE)} allLabel="Semua tahap" className="min-w-0 flex-1" />
          <Button variant={filter.unanswered ? "default" : "outline"} aria-pressed={filter.unanswered} onClick={() => onFilter({ unanswered: !filter.unanswered })}>
            Belum dibalas
          </Button>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        {loading && !data ? (
          <div className="space-y-3 p-3" role="status" aria-label="Memuat percakapan">
            {[...Array(5)].map((_, i) => (
              <Skeleton key={i} className="h-16 w-full" />
            ))}
          </div>
        ) : error && !data ? (
          <GagalMuat error={error} onRetry={reload} />
        ) : !data?.length ? (
          <div className="p-6 text-center text-sm text-muted-foreground">
            {difilter ? (
              "Tidak ada percakapan yang cocok. Ubah kata kunci atau filternya."
            ) : (
              <>
                <p>Belum ada kontak. Orang yang mengisi form di website atau landing page otomatis masuk ke sini.</p>
                <Button variant="outline" className="mt-3" onClick={onTambah}>
                  <UserPlus /> Tambah kontak
                </Button>
              </>
            )}
          </div>
        ) : (
          <ul className="divide-y">
            {data.map((k) => (
              <li key={k.id}>
                <button
                  type="button"
                  onClick={() => onBuka(k.id)}
                  aria-current={aktifId === String(k.id) ? "true" : undefined}
                  className="flex w-full gap-3 px-3 py-3 text-left outline-none hover:bg-muted/60 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset aria-[current=true]:bg-muted"
                >
                  <Avatar className="size-9">
                    <AvatarFallback>{initials(k.name)}</AvatarFallback>
                  </Avatar>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline justify-between gap-2">
                      <span className={cn("truncate text-sm", k.unread_count ? "font-bold" : "font-medium")}>{k.name}</span>
                      {k.last_message && <span className="shrink-0 text-xs text-muted-foreground">{timeAgo(k.last_message.sent_at)}</span>}
                    </span>
                    <span className="mt-0.5 block truncate text-sm text-muted-foreground">
                      {k.last_message ? `${k.last_message.direction === "out" ? "Anda: " : ""}${k.last_message.body}` : "Belum ada percakapan"}
                    </span>
                    <span className="mt-1.5 flex items-center gap-2">
                      <StatusBadge map={CRM_STAGE} value={k.stage} />
                      {k.unread_count > 0 && <span className="ml-auto rounded-full bg-brand px-1.5 text-xs font-semibold text-brand-foreground">{k.unread_count} baru</span>}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      {meta?.last_page > 1 && <Pager meta={meta} onPage={(page) => onFilter({ page })} />}
    </div>
  )
}

function GagalMuat({ error, onRetry }) {
  return (
    <div className="p-6 text-center text-sm">
      <p className="text-destructive">{error.message}</p>
      <Button variant="outline" size="sm" className="mt-3" onClick={onRetry}>
        Coba lagi
      </Button>
    </div>
  )
}

/** Percakapan dan detail satu kontak. Dipasang ulang (key) setiap berpindah kontak. */
function RuangKontak({ id, siapWa, onTutup, onBerubah }) {
  const { data: kontak, error, reload, setData } = useFetch(() => crmService.get(id), [id], { refreshMs: 10_000 })
  const [panel, setPanel] = useState(false)
  const [ubah, setUbah] = useState(false)
  const belumDibaca = kontak?.unread_count ?? 0

  // Pesan yang sudah tampil di layar dihitung terbaca, termasuk yang datang saat kontak ini terbuka
  useEffect(() => {
    if (!belumDibaca) return
    crmService.read(id).then(onBerubah, () => {})
  }, [id, belumDibaca, onBerubah])

  /** Jalankan aksi yang mengembalikan detail kontak, lalu tampilkan hasilnya. */
  async function jalankan(fn, pesan) {
    const res = await attempt(fn, pesan)
    if (res === undefined) return false
    if (res?.data?.messages) setData(res.data)
    reload() // membatalkan hasil polling lama yang mungkin masih berjalan
    onBerubah()
    return true
  }

  if (!kontak)
    return (
      <div className="min-w-0 2xl:col-span-2">
        <Button variant="ghost" size="icon-lg" className="m-2 lg:hidden" onClick={onTutup} aria-label="Kembali ke daftar">
          <ArrowLeft />
        </Button>
        {error ? <GagalMuat error={error.status === 404 ? { message: "Kontak ini tidak ada atau sudah dihapus." } : error} onRetry={reload} /> : <p className="p-6 text-sm text-muted-foreground" role="status">Memuat percakapan…</p>}
      </div>
    )

  const detail = (idPrefix) => (
    <DetailKontak
      idPrefix={idPrefix}
      kontak={kontak}
      jalankan={jalankan}
      onUbah={() => {
        setPanel(false)
        setUbah(true)
      }}
      onHapus={async () => {
        await crmService.remove(id)
        toast.success("Kontak dihapus.")
        onBerubah()
        onTutup()
      }}
    />
  )

  return (
    <>
      <Percakapan kontak={kontak} siapWa={siapWa} jalankan={jalankan} onKembali={onTutup} onDetail={() => setPanel(true)} />
      <aside className="overflow-y-auto border-l p-4 max-2xl:hidden" aria-label="Detail kontak">
        {detail("panel")}
      </aside>
      <Sheet open={panel} onOpenChange={setPanel}>
        <SheetContent className="overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Detail kontak</SheetTitle>
            <SheetDescription>Tahap, jadwal follow-up, dan catatan. Tidak terlihat oleh pelanggan.</SheetDescription>
          </SheetHeader>
          <div className="px-4 pb-6">{detail("sheet")}</div>
        </SheetContent>
      </Sheet>
      <FormKontak
        open={ubah}
        onOpenChange={setUbah}
        kontak={kontak}
        onSimpan={async (values) => {
          const { data } = await crmService.update(id, values)
          setData(data)
          onBerubah()
        }}
      />
    </>
  )
}

function Percakapan({ kontak, siapWa, jalankan, onKembali, onDetail }) {
  const gulir = useRef(null)
  const pesan = kontak.messages
  const terakhir = pesan.at(-1)?.id
  const hariIni = toYmd()

  useEffect(() => {
    gulir.current?.scrollTo({ top: gulir.current.scrollHeight })
  }, [terakhir])

  return (
    <div className="flex min-h-0 min-w-0 flex-col">
      <div className="flex items-center gap-2 border-b px-3 py-2.5">
        <Button variant="ghost" size="icon-lg" className="lg:hidden" onClick={onKembali} aria-label="Kembali ke daftar">
          <ArrowLeft />
        </Button>
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-sm font-semibold">{kontak.name}</h2>
          <p className="truncate text-xs text-muted-foreground">{kontakUtama(kontak)}</p>
        </div>
        <Button variant="outline" className="2xl:hidden" onClick={onDetail}>
          <Info /> Detail
        </Button>
      </div>

      <div ref={gulir} className="min-h-0 flex-1 space-y-2 overflow-y-auto bg-muted/40 p-4" role="log" aria-label={`Percakapan dengan ${kontak.name}`} tabIndex={0}>
        {!pesan.length && <p className="py-10 text-center text-sm text-muted-foreground">Belum ada percakapan. Tulis pesan pertama di bawah.</p>}
        {pesan.map((p, i) => {
          const tgl = toYmd(p.sent_at)
          const keluar = p.direction === "out"
          const jenis = JENIS_PESAN[p.type]
          return (
            <div key={p.id}>
              {(i === 0 || toYmd(pesan[i - 1].sent_at) !== tgl) && <p className="py-2 text-center text-xs text-muted-foreground">{tgl === hariIni ? "Hari ini" : formatDate(p.sent_at)}</p>}
              <div className={cn("w-fit max-w-[85%] rounded-xl px-3 py-2 text-sm sm:max-w-[70%]", keluar ? "ml-auto rounded-br-sm bg-primary text-primary-foreground" : "rounded-bl-sm border bg-card")}>
                {jenis && <p className="mb-1 text-xs font-semibold">{jenis}</p>}
                <p className="break-words whitespace-pre-wrap">{p.body}</p>
                <p className="mt-1 flex items-center justify-end gap-1 text-xs">
                  {jam(p.sent_at)}
                  {p.type === "manual" && <span>· dicatat manual</span>}
                  {keluar && <StatusKirim status={p.status} />}
                </p>
              </div>
              {p.status === "failed" && <p className="mt-1 text-right text-xs text-destructive">Gagal terkirim{p.error ? `: ${p.error}` : "."}</p>}
            </div>
          )
        })}
      </div>

      {siapWa && kontak.phone ? <BalasWhatsApp kontak={kontak} jalankan={jalankan} /> : <BalasManual kontak={kontak} siapWa={siapWa} jalankan={jalankan} />}
    </div>
  )
}

function StatusKirim({ status }) {
  if (status === "read") return <><CheckCheck className="size-3.5" aria-hidden="true" /> Dibaca</>
  if (status === "delivered") return <CheckCheck className="size-3.5" role="img" aria-label="Sampai" />
  if (status === "sent") return <Check className="size-3.5" role="img" aria-label="Terkirim" />
  return null
}

function TulisBalasan({ teks, setTeks, onEnter, placeholder, disabled }) {
  return (
    <Textarea
      value={teks}
      onChange={(e) => setTeks(e.target.value)}
      onKeyDown={(e) => {
        if (!onEnter || e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return
        e.preventDefault()
        onEnter()
      }}
      placeholder={placeholder}
      aria-label="Tulis balasan"
      className="max-h-40 min-h-11"
      rows={2}
      maxLength={4096}
      disabled={disabled}
    />
  )
}

function BalasanCepat({ onPilih, disabled }) {
  return BALASAN_CEPAT.map((b) => (
    <Button key={b.label} type="button" size="sm" variant="outline" disabled={disabled} onClick={() => onPilih(b.isi)}>
      {b.label}
    </Button>
  ))
}

/** WhatsApp Cloud API tersambung: kirim langsung dari sini. */
function BalasWhatsApp({ kontak, jalankan }) {
  const [teks, setTeks] = useState("")
  const [mengirim, setMengirim] = useState(false)
  const [kini, setKini] = useState(() => Date.now())
  const batas = kontak.reply_until ? new Date(kontak.reply_until).getTime() : 0
  const terbuka = batas > kini
  const template = useFetch(crmService.templates, [], { enabled: !terbuka })

  // Form berganti ke template tepat saat jendela 24 jam habis
  useEffect(() => {
    const t = setInterval(() => setKini(Date.now()), 30_000)
    return () => clearInterval(t)
  }, [])

  async function kirim(payload) {
    if (mengirim) return
    setMengirim(true)
    const ok = await jalankan(() => crmService.send(kontak.id, { via: "whatsapp", ...payload }))
    setMengirim(false)
    if (ok && payload.body) setTeks("")
  }
  const kirimTeks = () => teks.trim() && kirim({ body: teks.trim() })

  if (terbuka)
    return (
      <form
        className="space-y-2 border-t p-3"
        onSubmit={(e) => {
          e.preventDefault()
          kirimTeks()
        }}
      >
        <div className="flex flex-wrap items-center gap-2">
          <BalasanCepat onPilih={setTeks} disabled={mengirim} />
          <span className="ml-auto flex items-center gap-1 text-xs text-muted-foreground">
            <Clock className="size-3.5" aria-hidden="true" /> Bebas balas sampai {toYmd(batas) === toYmd() ? "hari ini" : "besok"} {jam(batas)}
          </span>
        </div>
        <div className="flex items-end gap-2">
          <TulisBalasan teks={teks} setTeks={setTeks} onEnter={kirimTeks} disabled={mengirim} placeholder="Tulis balasan. Enter untuk kirim, Shift+Enter untuk baris baru." />
          <Button type="submit" size="lg" disabled={!teks.trim() || mengirim} className="h-11 bg-whatsapp px-4 text-white hover:bg-whatsapp/90">
            <Send /> {mengirim ? "Mengirim…" : "Kirim"}
          </Button>
        </div>
      </form>
    )

  return (
    <div className="space-y-2 border-t p-3 text-sm">
      <p>
        <strong className="font-semibold">{batas ? "Sudah lewat 24 jam dari chat terakhirnya." : "Orang ini belum pernah chat ke nomor WhatsApp AndDev."}</strong>{" "}
        <span className="text-muted-foreground">WhatsApp hanya mengizinkan pesan template yang sudah disetujui, dan tiap kiriman bisa dikenai biaya.</span>
      </p>
      {template.error ? (
        <GagalMuat error={{ message: firstError(template.error) }} onRetry={template.reload} />
      ) : template.loading ? (
        <Skeleton className="h-14 w-full" />
      ) : !template.data?.length ? (
        <p className="rounded-lg border p-3 text-muted-foreground">Belum ada template yang bisa dipakai. Buat di WhatsApp Manager, isi teks saja, paling banyak satu variabel untuk nama.</p>
      ) : (
        <ul className="max-h-44 divide-y overflow-y-auto rounded-lg border">
          {template.data.map((t) => (
            <li key={t.name} className="flex items-center gap-3 p-2.5">
              <div className="min-w-0 flex-1">
                <p className="font-medium">{t.name}</p>
                <p className="text-xs text-muted-foreground">{t.body.replace("{{1}}", kontak.name)}</p>
              </div>
              <Button size="sm" variant="outline" disabled={mengirim} onClick={() => kirim({ template: t.name })} aria-label={`Kirim template ${t.name}`}>
                <Send /> Kirim
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

/** Tanpa Cloud API: pesan dikirim dari aplikasi WhatsApp atau email, lalu dicatat di sini. */
function BalasManual({ kontak, siapWa, jalankan }) {
  const [teks, setTeks] = useState("")
  const [dibuka, setDibuka] = useState(false)
  const [menyimpan, setMenyimpan] = useState(false)
  const isi = teks.trim()
  const aplikasi = kontak.phone ? "WhatsApp" : "email"
  const href = kontak.phone ? `https://wa.me/${kontak.phone}?text=${encodeURIComponent(isi)}` : `mailto:${kontak.email}?body=${encodeURIComponent(isi)}`

  async function catat(direction) {
    setMenyimpan(true)
    const ok = await jalankan(() => crmService.send(kontak.id, { via: "manual", direction, body: isi }), direction === "in" ? "Pesan masuk dicatat." : "Balasan dicatat.")
    setMenyimpan(false)
    if (!ok) return
    setTeks("")
    setDibuka(false)
  }

  return (
    <div className="space-y-2 border-t p-3">
      <div className="flex flex-wrap items-center gap-2">
        <BalasanCepat onPilih={setTeks} disabled={dibuka} />
      </div>
      <TulisBalasan teks={teks} setTeks={setTeks} disabled={dibuka || menyimpan} placeholder="Tulis balasan, atau tempel pesan dari mereka untuk dicatat." />
      {dibuka ? (
        <div className="flex flex-wrap items-center gap-2" role="status">
          <p className="min-w-0 flex-1 basis-48 text-sm">Sudah ditekan kirim di {aplikasi}?</p>
          <Button variant="outline" disabled={menyimpan} onClick={() => setDibuka(false)}>
            <X /> Belum jadi
          </Button>
          <Button disabled={menyimpan} onClick={() => catat("out")}>
            <Check /> Sudah, catat
          </Button>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-end gap-2">
          <p className="min-w-0 flex-1 basis-56 text-xs text-muted-foreground">
            {siapWa ? "Kontak ini belum punya nomor WhatsApp." : "WhatsApp belum tersambung ke CRM."} Balasan dikirim dari aplikasi {aplikasi}, lalu dicatat di sini.
          </p>
          <Button variant="outline" disabled={!isi || menyimpan} onClick={() => catat("in")}>
            Catat pesan masuk
          </Button>
          {isi ? (
            <Button asChild className={cn(kontak.phone && "bg-whatsapp text-white hover:bg-whatsapp/90")}>
              <a href={href} target="_blank" rel="noopener noreferrer" onClick={() => setDibuka(true)}>
                <ExternalLink /> Buka {aplikasi}
              </a>
            </Button>
          ) : (
            <Button disabled>
              <ExternalLink /> Buka {aplikasi}
            </Button>
          )}
        </div>
      )}
    </div>
  )
}

function DetailKontak({ kontak, jalankan, onUbah, onHapus, idPrefix }) {
  const { can } = useAuth()
  const [catatan, setCatatan] = useState("")
  const [tanggal, setTanggal] = useState(kontak.follow_up_on ?? "")
  const [sibuk, setSibuk] = useState(false)

  const simpan = (patch, pesan) => jalankan(() => crmService.update(kontak.id, patch), pesan)
  async function jadwalkan(v) {
    const lama = kontak.follow_up_on ?? ""
    setTanggal(v)
    // Saat tahun masih diketik, nilainya 0002, 0020, dan seterusnya
    if (v && v < "2000") return
    if (!(await simpan({ follow_up_on: v || null }, v ? `Follow-up dijadwalkan ${formatDate(`${v}T00:00:00`)}.` : "Jadwal follow-up dihapus."))) setTanggal(lama)
  }

  return (
    <div className="space-y-5">
      <div>
        <dl className="grid grid-cols-[6rem_minmax(0,1fr)] gap-y-1.5 text-sm">
          <dt className="text-muted-foreground">Kebutuhan</dt>
          <dd>{kontak.service ? serviceLabel(kontak.service) : "Belum diisi"}</dd>
          <dt className="text-muted-foreground">Perkiraan</dt>
          <dd>{kontak.value ? formatRupiah(kontak.value) : "Belum dihitung"}</dd>
          <dt className="text-muted-foreground">Sumber</dt>
          <dd>{sumberLabel(kontak.source)}</dd>
          {kontak.phone && kontak.email && (
            <>
              <dt className="text-muted-foreground">Email</dt>
              <dd className="break-all">{kontak.email}</dd>
            </>
          )}
        </dl>
        <Button variant="outline" size="sm" className="mt-3" onClick={onUbah}>
          <Pencil /> Ubah data
        </Button>
      </div>

      <FormField id={`${idPrefix}-tahap`} label="Tahap">
        <Select value={kontak.stage} onValueChange={(stage) => simpan({ stage }, `Tahap diubah ke ${CRM_STAGE[stage].label}.`)}>
          <SelectTrigger id={`${idPrefix}-tahap`} className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {toOptions(CRM_STAGE).map((o) => (
              <SelectItem key={o.value} value={o.value}>
                {o.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FormField>

      <FormField id={`${idPrefix}-fu`} label="Follow-up berikutnya">
        <Input id={`${idPrefix}-fu`} type="date" value={tanggal} onChange={(e) => jadwalkan(e.target.value)} />
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="outline" onClick={() => jadwalkan(tambahHari(1))}>Besok</Button>
          <Button size="sm" variant="outline" onClick={() => jadwalkan(tambahHari(3))}>3 hari lagi</Button>
          <Button size="sm" variant="outline" onClick={() => jadwalkan(tambahHari(7))}>Minggu depan</Button>
        </div>
      </FormField>

      <form
        className="space-y-2"
        onSubmit={async (e) => {
          e.preventDefault()
          if (!catatan.trim() || sibuk) return
          setSibuk(true)
          if (await jalankan(() => crmService.addNote(kontak.id, catatan.trim()), "Catatan disimpan.")) setCatatan("")
          setSibuk(false)
        }}
      >
        <FormField id={`${idPrefix}-catatan`} label="Catatan">
          <Textarea id={`${idPrefix}-catatan`} rows={2} maxLength={2000} value={catatan} onChange={(e) => setCatatan(e.target.value)} placeholder="Hanya terlihat di admin" />
        </FormField>
        <Button type="submit" size="sm" variant="outline" disabled={!catatan.trim() || sibuk}>
          <NotebookPen /> Simpan catatan
        </Button>
      </form>
      {kontak.notes.length > 0 && (
        <ul className="space-y-3">
          {kontak.notes.map((c) => (
            <li key={c.id} className="flex items-start gap-2 text-sm">
              <div className="min-w-0 flex-1">
                <p className="break-words whitespace-pre-wrap">{c.body}</p>
                <p className="text-xs text-muted-foreground">{timeAgo(c.created_at)}</p>
              </div>
              <ConfirmDelete title="Hapus catatan ini?" onConfirm={() => jalankan(() => crmService.removeNote(kontak.id, c.id).then(() => null), "Catatan dihapus.")}>
                <Button variant="ghost" size="icon" aria-label={`Hapus catatan: ${c.body.slice(0, 40)}`}>
                  <Trash2 />
                </Button>
              </ConfirmDelete>
            </li>
          ))}
        </ul>
      )}

      <div className="grid gap-2 border-t pt-5">
        {!can("clients") ? null : kontak.client_id ? (
          <Button variant="outline" asChild>
            <Link to={`/admin/clients/${kontak.client_id}/edit`}>Buka data klien</Link>
          </Button>
        ) : (
          <Button
            variant="outline"
            disabled={sibuk}
            onClick={async () => {
              setSibuk(true)
              await jalankan(() => crmService.convert(kontak.id), `${kontak.name} masuk ke daftar Klien.`)
              setSibuk(false)
            }}
          >
            Jadikan klien
          </Button>
        )}
        <ConfirmDelete title={`Hapus ${kontak.name}?`} description="Percakapan dan catatannya ikut terhapus dan tidak bisa dikembalikan. Pesan Masuk dan data klien tetap ada." onConfirm={onHapus}>
          <Button variant="ghost" className="text-destructive">
            <Trash2 /> Hapus kontak
          </Button>
        </ConfirmDelete>
      </div>
    </div>
  )
}

function FormKontak({ open, onOpenChange, kontak, onSimpan }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90svh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{kontak ? "Ubah kontak" : "Tambah kontak"}</DialogTitle>
          <DialogDescription>{kontak ? "Perubahan hanya berlaku di CRM, bukan di data klien." : "Untuk calon klien yang datang lewat chat, telepon, atau rekomendasi."}</DialogDescription>
        </DialogHeader>
        <IsiFormKontak kontak={kontak} onSimpan={onSimpan} onSelesai={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  )
}

function IsiFormKontak({ kontak, onSimpan, onSelesai }) {
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      name: kontak?.name ?? "",
      phone: kontak?.phone ? `+${kontak.phone}` : "",
      email: kontak?.email ?? "",
      service: kontak?.service ?? "",
      source: kontak?.source ?? "whatsapp",
      value: kontak?.value ?? "",
    },
  })

  async function submit(v) {
    try {
      await onSimpan({ ...v, phone: v.phone.trim() || null, email: v.email.trim() || null, service: v.service || null, value: v.value === "" ? null : Number(v.value) })
      toast.success(kontak ? "Kontak diperbarui." : "Kontak ditambahkan.")
      onSelesai()
    } catch (err) {
      if (!applyServerErrors(err, setError)) toast.error(firstError(err))
    }
  }

  return (
    <form onSubmit={handleSubmit(submit)} className="grid gap-4" noValidate>
      <FormField id="crm-name" label="Nama" required error={errors.name?.message}>
        <Input id="crm-name" aria-invalid={!!errors.name} {...register("name", { validate: (v) => v.trim().length >= 2 || "Nama minimal 2 huruf." })} />
      </FormField>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField id="crm-phone" label="Nomor WhatsApp" error={errors.phone?.message}>
          <Input id="crm-phone" type="tel" placeholder="08…" aria-invalid={!!errors.phone} {...register("phone", { validate: (v, f) => !!(v.trim() || f.email.trim()) || "Isi nomor WhatsApp atau email." })} />
        </FormField>
        <FormField id="crm-email" label="Email" error={errors.email?.message}>
          <Input id="crm-email" type="email" aria-invalid={!!errors.email} {...register("email")} />
        </FormField>
        <FormField id="crm-service" label="Kebutuhan" error={errors.service?.message}>
          <ControlledSelect control={control} name="service" id="crm-service" options={SERVICE_OPTIONS} noneLabel="Belum diisi" />
        </FormField>
        <FormField id="crm-source" label="Sumber" error={errors.source?.message}>
          <ControlledSelect control={control} name="source" id="crm-source" options={CLIENT_SOURCES} />
        </FormField>
      </div>
      <FormField id="crm-value" label="Perkiraan nilai (Rp)" error={errors.value?.message} hint="Kosongkan bila belum dihitung.">
        <Input id="crm-value" type="number" inputMode="numeric" min={0} step={1} aria-invalid={!!errors.value} {...register("value")} />
      </FormField>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onSelesai}>
          Batal
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Menyimpan…" : "Simpan kontak"}
        </Button>
      </DialogFooter>
    </form>
  )
}

function FollowUp({ onBuka, onBerubah }) {
  const { data, loading, error, reload } = useFetch(() => crmService.list({ follow_up: 1, per_page: 100 }))
  const kini = toYmd()

  async function ubah(k, tanggal, pesan) {
    const res = await attempt(() => crmService.update(k.id, { follow_up_on: tanggal }))
    if (!res) return
    toast.success(pesan, { action: { label: "Batalkan", onClick: () => ubah(k, k.follow_up_on, "Jadwal dikembalikan.") } })
    reload()
    onBerubah()
  }

  if (loading && !data) return <Skeleton className="h-40 max-w-4xl" />
  if (error && !data) return <GagalMuat error={error} onRetry={reload} />
  if (!data?.length)
    return (
      <div className="rounded-xl border p-10 text-center text-sm text-muted-foreground">
        <BellRing className="mx-auto mb-2 size-6" aria-hidden="true" />
        Belum ada jadwal follow-up. Buka satu percakapan, lalu pilih tanggal di Detail.
      </div>
    )

  const grup = [
    { judul: "Terlambat", isi: data.filter((k) => k.follow_up_on < kini), kelas: "text-destructive" },
    { judul: "Hari ini", isi: data.filter((k) => k.follow_up_on === kini) },
    { judul: "Nanti", isi: data.filter((k) => k.follow_up_on > kini), kelas: "text-muted-foreground" },
  ].filter((g) => g.isi.length)

  return (
    <div className="max-w-4xl space-y-8">
      {grup.map((g) => (
        <section key={g.judul}>
          <h2 className={cn("mb-1 text-base font-semibold", g.kelas)}>
            {g.judul} ({g.isi.length})
          </h2>
          <ul className="divide-y border-y">
            {g.isi.map((k) => (
              <li key={k.id} className="flex flex-wrap items-center gap-x-6 gap-y-3 py-4">
                <div className="min-w-0 flex-1 basis-72">
                  <p className="flex flex-wrap items-center gap-2 font-medium">
                    {k.name} <StatusBadge map={CRM_STAGE} value={k.stage} />
                  </p>
                  <p className="mt-0.5 text-sm">
                    {k.service ? serviceLabel(k.service) : "Kebutuhan belum diisi"}
                    {k.value > 0 && `, ${formatRupiah(k.value)}`}
                  </p>
                  <p className="mt-0.5 line-clamp-2 text-sm text-muted-foreground">{k.latest_note ?? (k.last_message_at ? `Terakhir chat ${timeAgo(k.last_message_at)}.` : "Belum ada percakapan.")}</p>
                </div>
                <p className="text-sm text-muted-foreground">{formatDate(`${k.follow_up_on}T00:00:00`)}</p>
                <div className="flex flex-wrap gap-2">
                  <Button onClick={() => onBuka(k.id)}>Buka chat</Button>
                  <Button variant="outline" onClick={() => ubah(k, tambahHari(1, k.follow_up_on > kini ? k.follow_up_on : kini), `Follow-up ${k.name} ditunda 1 hari.`)}>
                    Tunda 1 hari
                  </Button>
                  <Button variant="outline" onClick={() => ubah(k, null, `Follow-up ${k.name} selesai.`)}>
                    <Check /> Selesai
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
