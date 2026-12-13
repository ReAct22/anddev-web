/* eslint-disable react-refresh/only-export-components */
// Blok landing page untuk editor Puck. Ukuran memakai container query (@3xl dst.),
// jadi tampilan mengikuti lebar halaman, juga saat dikecilkan jadi gambar kecil di daftar template.
import { Suspense, lazy, useId, useState } from "react"
import { imageUrl } from "@/lib/image"
import { publicService } from "@/services"

// Hanya dipakai panel isian editor, jadi tidak ikut dimuat pengunjung
const ImageField = lazy(() => import("@/components/admin/image-field").then((m) => ({ default: m.ImageField })))

const ARCHIVO = "'Archivo Variable', system-ui, sans-serif"
export const TEMA = {
  anddev: {
    label: "AndDev: kertas dan ungu",
    vars: { "--lp-bg": "#fbfafc", "--lp-ink": "#18181b", "--lp-muted": "#52525b", "--lp-soft": "#f1eef6", "--lp-aksi": "#7c3aed", "--lp-di-aksi": "#ffffff", "--lp-garis": "#d9d4e3", "--lp-radius": "8px", "--lp-judul-font": ARCHIVO, "--lp-judul-tebal": 750, "--lp-judul-lebar": "118%", "--lp-judul-jarak": "-0.025em" },
  },
  panggung: {
    label: "AndDev game: gelap",
    vars: { "--lp-bg": "#09090b", "--lp-ink": "#f4f4f5", "--lp-muted": "#a1a1aa", "--lp-soft": "#18181b", "--lp-aksi": "#a78bfa", "--lp-di-aksi": "#09090b", "--lp-garis": "#3f3f46", "--lp-radius": "8px", "--lp-judul-font": ARCHIVO, "--lp-judul-tebal": 750, "--lp-judul-lebar": "118%", "--lp-judul-jarak": "-0.025em" },
  },
  kedai: {
    label: "Kedai: kuning, huruf lebar",
    vars: { "--lp-bg": "#f7c948", "--lp-ink": "#1b1608", "--lp-muted": "#4d3f12", "--lp-soft": "#fff6d6", "--lp-aksi": "#1b1608", "--lp-di-aksi": "#f7c948", "--lp-garis": "#1b1608", "--lp-radius": "0px", "--lp-judul-font": ARCHIVO, "--lp-judul-tebal": 850, "--lp-judul-lebar": "122%", "--lp-judul-jarak": "-0.035em" },
  },
  klinik: {
    label: "Klinik: putih dan toska, tenang",
    vars: { "--lp-bg": "#ffffff", "--lp-ink": "#12343b", "--lp-muted": "#47636a", "--lp-soft": "#e6f2f3", "--lp-aksi": "#0b6674", "--lp-di-aksi": "#ffffff", "--lp-garis": "#c9dfe2", "--lp-radius": "18px", "--lp-judul-font": ARCHIVO, "--lp-judul-tebal": 600, "--lp-judul-lebar": "100%", "--lp-judul-jarak": "-0.02em" },
  },
  hunian: {
    label: "Hunian: hijau tua, huruf serif",
    vars: { "--lp-bg": "#173026", "--lp-ink": "#eef3ec", "--lp-muted": "#b9cabf", "--lp-soft": "#21402f", "--lp-aksi": "#e3b04b", "--lp-di-aksi": "#1d1605", "--lp-garis": "#3d5c4b", "--lp-radius": "4px", "--lp-judul-font": "Georgia, 'Times New Roman', serif", "--lp-judul-tebal": 400, "--lp-judul-lebar": "100%", "--lp-judul-jarak": "-0.015em" },
  },
}

const gayaJudul = { fontFamily: "var(--lp-judul-font)", fontWeight: "var(--lp-judul-tebal)", fontStretch: "var(--lp-judul-lebar)", letterSpacing: "var(--lp-judul-jarak)" }
const Judul = ({ as: Tag = "h2", besar, children }) => (
  <Tag className={besar ? "text-4xl leading-[1.05] text-balance @3xl:text-6xl" : "text-3xl leading-tight text-balance @3xl:text-4xl"} style={gayaJudul}>
    {children}
  </Tag>
)
const Bagian = ({ lembut, className = "", children, ...rest }) => (
  <section className={lembut ? "bg-(--lp-soft)" : ""} {...rest}>
    <div className={`mx-auto max-w-5xl px-5 py-12 @3xl:px-8 @3xl:py-20 ${className}`}>{children}</div>
  </section>
)
const kelasTombol =
  "inline-flex min-h-12 items-center justify-center rounded-(--lp-radius) bg-(--lp-aksi) px-6 py-3 text-center font-semibold text-(--lp-di-aksi) outline-offset-4 hover:opacity-90 focus-visible:outline-2 focus-visible:outline-(--lp-ink)"

// Tempat foto yang kosong hanya terlihat di editor dan preview, tidak di halaman yang tayang.
const adaTempat = (src, puck) => !!src || puck?.metadata?.mode !== "tayang"

function Foto({ src, label, alt = "", utama, puck, className = "" }) {
  if (src)
    return (
      <img
        src={imageUrl(src, "f_auto,q_auto,w_1280")}
        alt={alt}
        {...(utama ? { fetchPriority: "high" } : { loading: "lazy", decoding: "async" })}
        className={`w-full rounded-(--lp-radius) object-cover ${className}`}
      />
    )
  if (!adaTempat(src, puck)) return null
  return <div className={`grid w-full place-items-center rounded-(--lp-radius) border-2 border-dashed border-(--lp-garis) bg-(--lp-soft) p-4 text-center text-sm text-(--lp-muted) ${className}`}>[{label}]</div>
}

function PilihFoto({ value, onChange, label }) {
  const id = useId()
  return (
    <div className="space-y-2 text-sm">
      <p className="font-medium">{label}</p>
      <Suspense fallback={<div className="aspect-video rounded-lg bg-muted" aria-busy="true" />}>
        <ImageField id={id} value={value} onChange={onChange} folder="landing-pages" uploadedText="Foto diunggah." hint="JPG, PNG, atau WebP, maks. 5 MB" />
      </Suspense>
    </div>
  )
}

const foto = (label) => ({ type: "custom", label, render: ({ value, onChange }) => <PilihFoto value={value} onChange={onChange} label={label} /> })
const teks = (label, extra) => ({ type: "text", label, ...extra })
const judul = teks("Judul", { contentEditable: true })
const paragraf = (label = "Teks") => ({ type: "textarea", label, contentEditable: true })

const nomorWa = (v) => String(v ?? "").replace(/\D/g, "").replace(/^0/, "62")
function TombolWa({ nomor, pesan, children }) {
  const n = nomorWa(nomor)
  if (!n) return <span className={kelasTombol}>{children} (nomor WA belum diisi)</span>
  return (
    <a className={kelasTombol} href={`https://wa.me/${n}?text=${encodeURIComponent(pesan || "")}`} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  )
}

function FormLead({ judul: j, teks: t, tombol, puck }) {
  const { mode, slug } = puck?.metadata ?? {}
  const [status, setStatus] = useState("isi") // isi | kirim | terkirim
  const [pesan, setPesan] = useState("")
  const [galat, setGalat] = useState({})
  const id = useId()

  async function kirim(e) {
    e.preventDefault()
    if (status === "kirim" || puck?.isEditing) return
    if (mode !== "tayang") return setPesan("Ini preview, jadi pesannya tidak dikirim. Form aktif setelah halaman ditayangkan.")
    const values = Object.fromEntries(new FormData(e.currentTarget))
    setStatus("kirim")
    setPesan("")
    setGalat({})
    try {
      await publicService.submitLead(slug, values)
      setStatus("terkirim")
    } catch (err) {
      setStatus("isi")
      setGalat(err.errors ?? {})
      // Kesalahan isian sudah ditulis di bawah kolomnya
      if (!Object.keys(err.errors ?? {}).length) setPesan(err.message)
    }
  }

  const kolom = (name, label, Tag, props) => (
    <div>
      <label className="block font-medium" htmlFor={id + name}>
        {label}
      </label>
      <Tag
        id={id + name}
        name={name}
        aria-invalid={galat[name] ? true : undefined}
        aria-describedby={galat[name] ? `${id}${name}-galat` : undefined}
        className="mt-1.5 block min-h-12 w-full rounded-(--lp-radius) border border-(--lp-muted) bg-(--lp-bg) px-3 py-2 text-base text-(--lp-ink) outline-offset-2 focus-visible:outline-2 focus-visible:outline-(--lp-ink) aria-invalid:border-2 aria-invalid:border-(--lp-ink)"
        {...props}
      />
      {galat[name] && (
        <p id={`${id}${name}-galat`} role="alert" className="mt-1.5">
          {galat[name][0]}
        </p>
      )}
    </div>
  )

  return (
    <Bagian id="form" className="grid gap-8 @3xl:grid-cols-2 @3xl:gap-14">
      <div className="space-y-4">
        <Judul>{j}</Judul>
        <div className="text-lg text-(--lp-muted)">{t}</div>
      </div>
      {status === "terkirim" ? (
        <p role="status" className="self-start rounded-(--lp-radius) border border-(--lp-garis) bg-(--lp-soft) p-6 text-lg">
          Terima kasih, pesannya sudah masuk. Kami hubungi lewat kontak yang Anda isi.
        </p>
      ) : (
        <form className="space-y-4" onSubmit={kirim}>
          {kolom("name", "Nama", "input", { required: true, minLength: 2, maxLength: 100, autoComplete: "name" })}
          {kolom("contact", "Nomor WhatsApp atau email", "input", { required: true, minLength: 6, maxLength: 150 })}
          {kolom("message", "Kebutuhan (boleh dikosongkan)", "textarea", { rows: 3, maxLength: 2000 })}
          {/* Jebakan bot: tidak terlihat dan tidak bisa difokus, manusia tidak akan mengisinya */}
          <input type="text" name="company_website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
          <button type="submit" disabled={status === "kirim"} className={`${kelasTombol} w-full disabled:cursor-not-allowed disabled:opacity-60`}>
            {status === "kirim" ? "Mengirim…" : tombol}
          </button>
          <p role="status" className="empty:hidden">
            {pesan}
          </p>
        </form>
      )}
    </Bagian>
  )
}

export const config = {
  categories: {
    utama: { title: "Utama", components: ["Pembuka", "Cerita", "DaftarHarga", "Galeri"] },
    percaya: { title: "Info dan kepercayaan", components: ["Testimoni", "JamLokasi"] },
    aksi: { title: "Ajakan", components: ["FormKontak", "AjakanWa"] },
  },
  root: {
    fields: {
      title: teks("Judul halaman (tab browser)"),
      deskripsi: { type: "textarea", label: "Deskripsi (muncul di hasil pencarian)" },
      tema: { type: "select", label: "Tema warna dan huruf", options: Object.entries(TEMA).map(([value, t]) => ({ value, label: t.label })) },
    },
    render: ({ children, tema }) => (
      <div className="@container min-h-svh bg-(--lp-bg) text-base text-(--lp-ink)" style={(TEMA[tema] ?? TEMA.klinik).vars}>
        {children}
      </div>
    ),
  },
  components: {
    Pembuka: {
      label: "Pembuka",
      fields: {
        judul,
        teks: paragraf(),
        tombol: teks("Tulisan tombol"),
        susunan: { type: "select", label: "Susunan", options: [{ value: "samping", label: "Foto di samping" }, { value: "atas", label: "Foto lebar di atas" }, { value: "tanpa", label: "Tanpa foto" }] },
        foto: foto("Foto utama"),
      },
      defaultProps: { judul: "Tulis kalimat utama di sini", teks: "Satu atau dua kalimat tentang apa yang dijual dan untuk siapa.", tombol: "Hubungi kami", susunan: "samping", foto: "" },
      render: ({ judul: j, teks: t, tombol, susunan, foto: f, puck }) => {
        const isi = (
          <div className="space-y-6">
            <Judul as="h1" besar>{j}</Judul>
            <div className="max-w-[46ch] text-lg text-(--lp-muted) @3xl:text-xl">{t}</div>
            <a href="#form" className={kelasTombol}>{tombol}</a>
          </div>
        )
        if (susunan === "atas")
          return (
            <section>
              <Foto src={f} puck={puck} utama label="Foto utama, lebar" className="h-64 rounded-none! border-0! @3xl:h-[26rem]" />
              <div className="mx-auto max-w-5xl px-5 py-12 @3xl:px-8 @3xl:py-16">{isi}</div>
            </section>
          )
        return (
          <Bagian className={susunan === "samping" && adaTempat(f, puck) ? "grid items-center gap-10 @3xl:grid-cols-[1.4fr_1fr]" : ""}>
            {isi}
            {susunan === "samping" && <Foto src={f} puck={puck} utama label="Foto utama" className="aspect-[4/5] max-h-[30rem]" />}
          </Bagian>
        )
      },
    },
    Cerita: {
      label: "Teks dan foto",
      fields: {
        judul,
        isi: paragraf("Isi"),
        posisi: { type: "radio", label: "Posisi foto", options: [{ value: "kiri", label: "Kiri" }, { value: "kanan", label: "Kanan" }] },
        foto: foto("Foto"),
      },
      defaultProps: { judul: "Judul bagian", isi: "Ceritakan usahanya dengan bahasa sehari-hari.", posisi: "kiri", foto: "" },
      render: ({ judul: j, isi, posisi, foto: f, puck }) => (
        <Bagian lembut className={adaTempat(f, puck) ? "grid items-center gap-8 @3xl:grid-cols-2 @3xl:gap-14" : ""}>
          <Foto src={f} puck={puck} label="Foto suasana" className={`aspect-[4/3] ${posisi === "kanan" ? "@3xl:order-2" : ""}`} />
          <div className="space-y-4">
            <Judul>{j}</Judul>
            <div className="max-w-[60ch] text-lg whitespace-pre-line text-(--lp-muted)">{isi}</div>
          </div>
        </Bagian>
      ),
    },
    DaftarHarga: {
      label: "Daftar menu atau harga",
      fields: {
        judul,
        items: { type: "array", label: "Daftar", getItemSummary: (i) => i.nama || "Tanpa nama", arrayFields: { nama: teks("Nama"), ket: teks("Keterangan"), harga: teks("Harga") }, defaultItemProps: { nama: "Nama item", ket: "", harga: "[Harga]" } },
        catatan: teks("Catatan kaki"),
      },
      defaultProps: { judul: "Daftar harga", items: [{ nama: "Nama item", ket: "Keterangan singkat", harga: "[Harga]" }], catatan: "" },
      render: ({ judul: j, items = [], catatan }) => (
        <Bagian>
          <Judul>{j}</Judul>
          <ul className="mt-8 grid gap-x-14 @3xl:grid-cols-2">
            {items.map((i, n) => (
              <li key={n} className="flex items-baseline justify-between gap-6 border-t border-(--lp-garis) py-4">
                <span>
                  <span className="block text-lg font-semibold">{i.nama}</span>
                  {i.ket && <span className="text-(--lp-muted)">{i.ket}</span>}
                </span>
                <span className="shrink-0 font-semibold tabular-nums">{i.harga}</span>
              </li>
            ))}
          </ul>
          {catatan && <p className="mt-6 text-sm text-(--lp-muted)">{catatan}</p>}
        </Bagian>
      ),
    },
    Galeri: {
      label: "Galeri foto",
      fields: {
        judul,
        items: { type: "array", label: "Foto", max: 5, getItemSummary: (_, i) => `Foto ${(i ?? 0) + 1}`, arrayFields: { foto: foto("Foto"), alt: teks("Keterangan foto") }, defaultItemProps: { foto: "", alt: "" } },
      },
      defaultProps: { judul: "Galeri", items: [{ foto: "", alt: "" }, { foto: "", alt: "" }, { foto: "", alt: "" }] },
      render: ({ judul: j, items = [], puck }) => {
        const tampil = items.filter((i) => adaTempat(i.foto, puck))
        if (!tampil.length && puck?.metadata?.mode === "tayang") return <></>
        return (
          <Bagian>
            <Judul>{j}</Judul>
            <div className="mt-8 grid grid-cols-2 gap-3 @3xl:grid-cols-4 @3xl:gap-4">
              {tampil.map((i, n) => (
                <Foto key={n} src={i.foto} alt={i.alt} puck={puck} label={`Foto ${n + 1}`} className={n === 0 ? "col-span-2 row-span-2 h-full min-h-56" : "aspect-square"} />
              ))}
            </div>
          </Bagian>
        )
      },
    },
    Testimoni: {
      label: "Testimoni",
      fields: {
        judul,
        items: { type: "array", label: "Testimoni asli", getItemSummary: (i) => i.nama || "Tanpa nama", arrayFields: { isi: { type: "textarea", label: "Kutipan" }, nama: teks("Nama") }, defaultItemProps: { isi: "[Kutipan asli dari pelanggan]", nama: "[Nama pelanggan]" } },
      },
      defaultProps: { judul: "Kata pelanggan", items: [{ isi: "[Kutipan asli dari pelanggan]", nama: "[Nama pelanggan]" }] },
      render: ({ judul: j, items = [] }) => (
        <Bagian>
          <Judul>{j}</Judul>
          <div className="mt-8 grid gap-8 @3xl:grid-cols-2">
            {items.map((i, n) => (
              <figure key={n}>
                <blockquote className="text-xl">{i.isi}</blockquote>
                <figcaption className="mt-3 text-(--lp-muted)">{i.nama}</figcaption>
              </figure>
            ))}
          </div>
        </Bagian>
      ),
    },
    JamLokasi: {
      label: "Jam dan lokasi",
      fields: {
        judul,
        alamat: paragraf("Alamat"),
        maps: teks("Link Google Maps"),
        jam: { type: "array", label: "Jam buka", getItemSummary: (i) => i.hari || "Hari", arrayFields: { hari: teks("Hari"), jam: teks("Jam") }, defaultItemProps: { hari: "Hari", jam: "[Jam buka]" } },
      },
      defaultProps: { judul: "Jam buka dan lokasi", alamat: "[Alamat lengkap]", maps: "", jam: [{ hari: "Senin sampai Jumat", jam: "[Jam buka]" }, { hari: "Sabtu dan Minggu", jam: "[Jam buka]" }] },
      render: ({ judul: j, alamat, maps, jam = [] }) => (
        <Bagian lembut className="grid gap-8 @3xl:grid-cols-2 @3xl:gap-14">
          <div className="space-y-4">
            <Judul>{j}</Judul>
            <div className="text-lg whitespace-pre-line text-(--lp-muted)">{alamat}</div>
            {/^https:\/\//.test(maps || "") && (
              <a href={maps} target="_blank" rel="noopener noreferrer" className="inline-block py-2 font-semibold underline underline-offset-4">
                Buka di Google Maps
              </a>
            )}
          </div>
          <dl className="self-end">
            {jam.map((b, n) => (
              <div key={n} className="flex justify-between gap-6 border-t border-(--lp-garis) py-4 text-lg">
                <dt>{b.hari}</dt>
                <dd className="font-semibold tabular-nums">{b.jam}</dd>
              </div>
            ))}
          </dl>
        </Bagian>
      ),
    },
    FormKontak: {
      label: "Form kontak",
      fields: { judul, teks: paragraf(), tombol: teks("Tulisan tombol") },
      defaultProps: { judul: "Tinggalkan nomor WhatsApp", teks: "Kami hubungi di jam kerja.", tombol: "Kirim nomor saya" },
      render: FormLead,
    },
    AjakanWa: {
      label: "Ajakan WhatsApp",
      fields: { judul, tombol: teks("Tulisan tombol"), nomor: teks("Nomor WhatsApp tujuan"), pesan: { type: "textarea", label: "Pesan awal yang terisi" } },
      defaultProps: { judul: "Ada pertanyaan?", tombol: "Chat lewat WhatsApp", nomor: "", pesan: "Halo, saya lihat dari website." },
      render: ({ judul: j, tombol, nomor, pesan }) => (
        <Bagian className="flex flex-col items-start gap-6 @3xl:flex-row @3xl:items-center @3xl:justify-between">
          <Judul>{j}</Judul>
          <TombolWa nomor={nomor} pesan={pesan}>{tombol}</TombolWa>
        </Bagian>
      ),
    },
  },
}
