import { useState } from "react"
import { Link } from "react-router"
import { Languages, RefreshCw } from "lucide-react"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import { FilterSelect, PageHeader, Pager, SearchInput, attempt, firstError } from "@/components/admin/kit"
import TEKS from "@/data/teks.json"
import { useFetch } from "@/hooks/use-fetch"
import { useAuth } from "@/lib/auth"
import { publicService, translationService } from "@/services"

const PER_HALAMAN = 20
// Batas satu panggilan ke server (50 teks) dan ke Google (sekitar 30 ribu karakter)
const MAKS_TEKS = 50
const MAKS_KARAKTER = 20_000

const FILTER = [
  { value: "belum", label: "Belum diterjemahkan" },
  { value: "otomatis", label: "Hasil otomatis" },
  { value: "manual", label: "Sudah dikoreksi" },
]

/** Teks dari kode ditambah isi yang diatur di admin: portofolio, produk, dan studio yang tayang. */
async function muat() {
  const [baris, portofolio, produk, studio] = await Promise.all([translationService.list(), publicService.portfolios(), publicService.products(), publicService.studio()])
  const s = studio.data ?? {}
  const semua = [
    ...TEKS,
    ...portofolio.data.flatMap((p) => [p.headline, p.summary, p.type, p.role, p.duration, ...(p.tags ?? []), p.problem, p.solution, p.result, p.cta]),
    ...produk.data.flatMap((p) => [p.summary, p.description]),
    s.title,
    s.intro,
    ...(s.story ?? []),
    ...(s.values ?? []).flatMap((v) => [v.title, v.text]),
    ...(s.experience ?? []).flatMap((e) => [e.period, e.title, e.text]),
  ]
  const sumber = [...new Set(semua.map((x) => x?.trim()).filter((x) => x && !x.startsWith("TODO:")))]
  return { data: { sumber, hasil: Object.fromEntries(baris.data.map((b) => [b.source, b])) } }
}

function kelompokkan(daftar) {
  const grup = []
  let karakter = 0
  for (const x of daftar) {
    if (!grup.length || grup.at(-1).length >= MAKS_TEKS || karakter + x.length > MAKS_KARAKTER) {
      grup.push([])
      karakter = 0
    }
    grup.at(-1).push(x)
    karakter += x.length
  }
  return grup
}

const variabel = (s) => [...new Set(s.match(/{\w+}/g) ?? [])]

export default function Translations() {
  const { can } = useAuth()
  const { data, error, reload, setData } = useFetch(muat, [])
  const [cari, setCari] = useState("")
  const [filter, setFilter] = useState("")
  const [hal, setHal] = useState(1)
  const [progres, setProgres] = useState(null) // { selesai, total } selama terjemahan otomatis berjalan

  const judul = <PageHeader title="Terjemahan" description="Versi Inggris situs utama. Koreksi tersimpan begitu Anda keluar dari kolomnya." />
  if (error)
    return (
      <>
        {judul}
        <p className="mb-3 text-destructive">{error.message}</p>
        <Button variant="outline" onClick={reload}>
          Coba lagi
        </Button>
      </>
    )
  if (!data)
    return (
      <>
        {judul}
        <Skeleton className="h-96 rounded-xl" />
      </>
    )

  const { sumber, hasil } = data
  const belum = sumber.filter((s) => !hasil[s])
  const kata = cari.toLowerCase()
  const cocok = sumber.filter((s) => {
    const h = hasil[s]
    if (filter === "belum" && h) return false
    if (filter === "otomatis" && (!h || h.is_manual)) return false
    if (filter === "manual" && !h?.is_manual) return false
    return !kata || s.toLowerCase().includes(kata) || h?.text.toLowerCase().includes(kata)
  })
  const halAkhir = Math.max(1, Math.ceil(cocok.length / PER_HALAMAN))
  const halIni = Math.min(hal, halAkhir)

  async function terjemahkanSemua() {
    let terkini = hasil
    let selesai = 0
    setProgres({ selesai, total: belum.length })
    try {
      for (const grup of kelompokkan(belum)) {
        const res = await translationService.auto(grup)
        terkini = { ...terkini, ...Object.fromEntries(res.data.map((b) => [b.source, b])) }
        selesai += grup.length
        setData({ sumber, hasil: terkini })
        setProgres({ selesai, total: belum.length })
      }
      toast.success(`${selesai} teks diterjemahkan. Periksa hasilnya sebelum ditampilkan ke pengunjung.`)
    } catch (e) {
      toast.error(`${firstError(e)}${selesai ? ` ${selesai} teks sebelumnya sudah tersimpan.` : ""}`)
    }
    setProgres(null)
  }

  const simpanBaris = (source, baris) => {
    const baru = { ...hasil }
    if (baris) baru[source] = baris
    else delete baru[source]
    setData({ sumber, hasil: baru })
  }

  return (
    <>
      <PageHeader
        title="Terjemahan"
        description="Versi Inggris situs utama. Koreksi tersimpan begitu Anda keluar dari kolomnya."
        actions={
          <>
            {can("settings") && (
              <Button asChild variant="outline">
                <Link to="/admin/settings?tab=translate">Atur API key</Link>
              </Button>
            )}
            <Button disabled={!belum.length || !!progres} onClick={terjemahkanSemua}>
              <Languages /> {progres ? `Menerjemahkan ${progres.selesai}/${progres.total}…` : belum.length ? `Terjemahkan ${belum.length} teks` : "Semua sudah diterjemahkan"}
            </Button>
          </>
        }
      />
      <div className="mb-4 flex flex-wrap gap-3">
        <SearchInput
          value={cari}
          onChange={(v) => {
            setCari(v)
            setHal(1)
          }}
          placeholder="Cari teks"
          className="w-full sm:w-72"
        />
        <FilterSelect
          value={filter}
          onChange={(v) => {
            setFilter(v)
            setHal(1)
          }}
          options={FILTER}
          allLabel="Semua teks"
          className="w-52"
        />
      </div>
      <Card className="gap-0 py-0">
        <ul className="divide-y">
          {cocok.slice((halIni - 1) * PER_HALAMAN, halIni * PER_HALAMAN).map((s) => (
            <Baris key={`${s}|${hasil[s]?.text ?? ""}`} source={s} baris={hasil[s]} kunci={!!progres} onSimpan={simpanBaris} />
          ))}
          {!cocok.length && <li className="py-12 text-center text-sm text-muted-foreground">Tidak ada teks yang cocok.</li>}
        </ul>
        <Pager meta={{ current_page: halIni, last_page: halAkhir, total: cocok.length, per_page: PER_HALAMAN }} onPage={setHal} />
      </Card>
    </>
  )
}

function Baris({ source, baris, kunci, onSimpan }) {
  const [sibuk, setSibuk] = useState(false)
  const [galat, setGalat] = useState("")

  async function simpan(e) {
    const text = e.target.value.trim()
    if (text === (baris?.text ?? "")) return setGalat("")
    const hilang = text ? variabel(source).filter((v) => !text.includes(v)) : []
    if (hilang.length) return setGalat(`Belum disimpan: ${hilang.join(", ")} harus tetap ada, nanti diganti nama atau angka.`)
    setGalat("")
    setSibuk(true)
    const res = await attempt(() => translationService.save(source, text), text ? "Koreksi disimpan." : "Terjemahan dihapus.")
    setSibuk(false)
    if (res) onSimpan(source, res.data)
  }

  async function ulangi() {
    setSibuk(true)
    const res = await attempt(() => translationService.auto([source], true))
    setSibuk(false)
    if (res) onSimpan(source, res.data[0])
  }

  return (
    <li className="grid gap-3 p-4 md:grid-cols-2 md:gap-6">
      <div className="min-w-0 space-y-2">
        <p className="text-sm break-words whitespace-pre-line">{source}</p>
        <Badge variant={baris ? "secondary" : "outline"}>{!baris ? "Belum diterjemahkan" : baris.is_manual ? "Dikoreksi" : "Otomatis"}</Badge>
      </div>
      <div className="flex min-w-0 items-start gap-2">
        <div className="min-w-0 flex-1">
          <Textarea lang="en" aria-label={`Terjemahan Inggris: ${source.slice(0, 80)}`} aria-invalid={!!galat} rows={2} className="min-h-0" defaultValue={baris?.text ?? ""} disabled={sibuk || kunci} onBlur={simpan} />
          {galat && (
            <p role="alert" className="mt-1 text-sm text-destructive">
              {galat}
            </p>
          )}
        </div>
        <Button variant="ghost" size="icon" disabled={sibuk || kunci} aria-label={baris ? "Terjemahkan ulang dengan Google" : "Terjemahkan dengan Google"} title="Terjemahkan dengan Google" onClick={ulangi}>
          <RefreshCw />
        </Button>
      </div>
    </li>
  )
}
