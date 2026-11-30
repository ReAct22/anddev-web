import { useState } from "react"
import { Link, useNavigate, useParams } from "react-router"
import { Controller, useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Skeleton } from "@/components/ui/skeleton"
import { FormField, PageHeader, UrlInput, firstError } from "@/components/admin/kit"
import { ImageField } from "@/components/admin/image-field"
import { portfolioService } from "@/services"
import { isValidUrl } from "@/lib/format"

// Aturan sama dengan README-API.md §Portofolio
const isUrlOrPath = (v) => !v || isValidUrl(v) || /^\/\S*$/.test(v)
// Tag & stack diketik dipisah koma; dikirim sebagai array (rapi, tanpa duplikat)
const toList = (v) => [...new Set(String(v ?? "").split(",").map((x) => x.trim()).filter(Boolean))]
const listField = (max, label) =>
  z
    .string()
    .refine((v) => toList(v).length <= max, `Maksimal ${max} ${label}.`)
    .refine((v) => toList(v).every((x) => x.length <= 50), "Tiap item maksimal 50 karakter.")

const schema = z.object({
  title: z.string().trim().min(2, "Judul minimal 2 karakter.").max(150, "Maksimal 150 karakter."),
  slug: z
    .string()
    .trim()
    .max(160, "Maksimal 160 karakter.")
    .refine((v) => !v || /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v), "Hanya huruf kecil, angka, dan tanda hubung."),
  headline: z.string().trim().max(255, "Maksimal 255 karakter."),
  summary: z.string().trim().max(500, "Maksimal 500 karakter."),
  type: z.string().trim().max(100, "Maksimal 100 karakter."),
  role: z.string().trim().max(150, "Maksimal 150 karakter."),
  duration: z.string().trim().max(100, "Maksimal 100 karakter."),
  image_url: z.string().trim().max(255, "Maksimal 255 karakter.").refine(isUrlOrPath, 'Isi URL http(s) lengkap atau path yang diawali "/".'),
  tags: listField(20, "tag"),
  stack: listField(30, "teknologi"),
  problem: z.string().max(10000, "Maksimal 10.000 karakter."),
  solution: z.string().max(10000, "Maksimal 10.000 karakter."),
  result: z.string().max(10000, "Maksimal 10.000 karakter."),
  demo_url: z.string().trim().max(255, "Maksimal 255 karakter.").refine((v) => !v || isValidUrl(v), "URL harus diawali http:// atau https://"),
  cta: z.string().trim().max(255, "Maksimal 255 karakter."),
  status: z.enum(["draft", "published"]),
  sort_order: z.coerce.number().int("Harus bilangan bulat.").min(0, "Minimal 0.").max(65535, "Maksimal 65535."),
})

const EMPTY = {
  title: "",
  slug: "",
  headline: "",
  summary: "",
  type: "",
  role: "",
  duration: "",
  image_url: "",
  tags: "",
  stack: "",
  problem: "",
  solution: "",
  result: "",
  demo_url: "",
  cta: "",
  status: "draft",
  sort_order: 0,
}

function Chips({ value }) {
  const items = toList(value)
  if (!items.length) return null
  return (
    <div className="flex flex-wrap gap-1">
      {items.map((t) => (
        <Badge key={t} variant="secondary">
          {t}
        </Badge>
      ))}
    </div>
  )
}

export default function PortfolioForm() {
  const { id } = useParams()
  const editing = Boolean(id)
  const navigate = useNavigate()
  const [loadError, setLoadError] = useState(null)
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting, isLoading },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: editing
      ? async () => {
          try {
            const { data } = await portfolioService.get(id)
            const values = Object.fromEntries(Object.keys(EMPTY).map((k) => [k, data[k] ?? EMPTY[k]]))
            return { ...values, tags: (data.tags ?? []).join(", "), stack: (data.stack ?? []).join(", ") }
          } catch (e) {
            setLoadError(e)
            return EMPTY
          }
        }
      : EMPTY,
  })
  const [demoUrl, tags, stack, status] = useWatch({ control, name: ["demo_url", "tags", "stack", "status"] })
  const [uploading, setUploading] = useState(false)

  async function onSubmit(values) {
    try {
      const payload = { ...values, tags: toList(values.tags), stack: toList(values.stack) }
      // Slug kosong tidak dikirim: saat membuat, server membuatnya dari judul; saat mengubah, slug lama dipertahankan
      if (!payload.slug) delete payload.slug
      if (editing) await portfolioService.update(id, payload)
      else await portfolioService.create(payload)
      toast.success(editing ? "Perubahan disimpan." : "Studi kasus ditambahkan.")
      navigate("/admin/portfolios")
    } catch (err) {
      if (err?.status === 422 && err.errors) {
        // "tags.3" / "stack.0" dari API ditampilkan di field tags/stack
        Object.entries(err.errors).forEach(([k, msgs]) => setError(k.replace(/^(tags|stack)\..*$/, "$1"), { message: msgs[0] }))
      }
      toast.error(firstError(err))
    }
  }

  const area = (name, label, hint) => (
    <FormField id={name} label={label} error={errors[name]?.message} hint={hint} className="sm:col-span-2">
      <Textarea id={name} rows={5} {...register(name)} aria-invalid={!!errors[name]} />
    </FormField>
  )

  return (
    <>
      <PageHeader title={editing ? "Ubah studi kasus" : "Studi kasus baru"} description="Tampil di /proyek dan Beranda bila statusnya Tayang." />
      {loadError ? (
        <p className="text-destructive">{loadError.status === 404 ? "Studi kasus tidak ditemukan atau sudah dihapus." : loadError.message}</p>
      ) : isLoading ? (
        <Skeleton className="h-96 w-full max-w-3xl rounded-xl" />
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid max-w-3xl gap-4">
          <Card>
            <CardHeader>
              <CardTitle>Ringkasan</CardTitle>
              <CardDescription>Tampil di kartu proyek dan bagian atas halaman detail.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <FormField id="title" label="Judul" required error={errors.title?.message}>
                <Input id="title" placeholder="Telephony" {...register("title")} aria-invalid={!!errors.title} />
              </FormField>
              <FormField id="slug" label="Slug" error={errors.slug?.message} hint={editing ? "URL: /proyek/slug. Tidak ikut berubah saat judul diubah." : "Kosongkan agar dibuat dari judul."}>
                <Input id="slug" placeholder="telephony" {...register("slug")} aria-invalid={!!errors.slug} />
              </FormField>
              <FormField id="headline" label="Headline" error={errors.headline?.message} className="sm:col-span-2" hint="Judul besar di halaman detail.">
                <Input id="headline" {...register("headline")} aria-invalid={!!errors.headline} />
              </FormField>
              <FormField id="summary" label="Ringkasan" error={errors.summary?.message} className="sm:col-span-2" hint="1–2 kalimat: apa sistemnya dan untuk siapa. Juga dipakai sebagai deskripsi saat link dibagikan.">
                <Textarea id="summary" rows={2} {...register("summary")} aria-invalid={!!errors.summary} />
              </FormField>
              <FormField id="type" label="Tipe" error={errors.type?.message}>
                <Input id="type" placeholder="Dashboard web" {...register("type")} />
              </FormField>
              <FormField id="role" label="Peran" error={errors.role?.message}>
                <Input id="role" placeholder="Developer (frontend + backend)" {...register("role")} />
              </FormField>
              <FormField id="duration" label="Durasi" error={errors.duration?.message}>
                <Input id="duration" placeholder="3 bulan" {...register("duration")} />
              </FormField>
              <FormField id="tags" label="Tag" error={errors.tags?.message} hint="Pisahkan dengan koma. Tampil di kartu proyek.">
                <Input id="tags" placeholder="Dashboard, Telephony" {...register("tags")} aria-invalid={!!errors.tags} />
                <Chips value={tags} />
              </FormField>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Isi studi kasus</CardTitle>
              <CardDescription>Bagian yang dikosongkan tidak ditampilkan. Ganti baris dengan Enter.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              {area("problem", "Masalah", "Situasi sebelum sistem ada.")}
              {area("solution", "Solusi", "Fitur utama dan alasan pendekatannya.")}
              <FormField id="stack" label="Teknologi" error={errors.stack?.message} className="sm:col-span-2" hint="Pisahkan dengan koma.">
                <Input id="stack" placeholder="Laravel, PHP, JavaScript" {...register("stack")} aria-invalid={!!errors.stack} />
                <Chips value={stack} />
              </FormField>
              {area("result", "Hasil", "Hasil nyata yang bisa dibuktikan.")}
              <FormField id="cta" label="Ajakan penutup" error={errors.cta?.message} className="sm:col-span-2" hint='Kosong = "Punya kebutuhan serupa?"'>
                <Input id="cta" placeholder="Butuh dashboard atau sistem serupa?" {...register("cta")} />
              </FormField>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Tampilan</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <FormField id="image_url" label="Gambar" error={errors.image_url?.message} className="sm:col-span-2" hint='Unggah screenshot, atau isi URL https:// / path file di folder public situs (mis. "/img/projects/telephony.png").'>
                <Controller
                  control={control}
                  name="image_url"
                  render={({ field }) => (
                    <ImageField folder="portfolios" value={field.value} onChange={field.onChange} invalid={!!errors.image_url} placeholder="https:// atau /img/projects/nama.png" onBusyChange={setUploading} />
                  )}
                />
              </FormField>
              <FormField id="demo_url" label="URL demo" error={errors.demo_url?.message} className="sm:col-span-2" hint='Kosongkan bila tidak ada; tombol "Lihat demo" ikut tersembunyi.'>
                <UrlInput id="demo_url" register={register("demo_url")} value={demoUrl} onInvalid={() => setError("demo_url", { message: "URL harus diawali http:// atau https://" })} />
              </FormField>
              <FormField id="sort_order" label="Urutan" error={errors.sort_order?.message} hint="Angka kecil tampil duluan.">
                <Input id="sort_order" type="number" min={0} max={65535} {...register("sort_order")} aria-invalid={!!errors.sort_order} />
              </FormField>
              <Controller
                control={control}
                name="status"
                render={({ field }) => (
                  <div className="flex items-start justify-between gap-4 self-end rounded-lg border p-3">
                    <div>
                      <label htmlFor="status" className="text-sm font-medium">
                        Tayang di website
                      </label>
                      <p className="text-xs text-muted-foreground">{status === "published" ? "Terlihat publik." : "Draf, hanya admin."}</p>
                    </div>
                    <Switch id="status" checked={field.value === "published"} onCheckedChange={(v) => field.onChange(v ? "published" : "draft")} />
                  </div>
                )}
              />
            </CardContent>
          </Card>

          <div className="flex gap-2">
            <Button type="submit" disabled={isSubmitting || uploading}>
              {isSubmitting ? "Menyimpan…" : uploading ? "Menunggu unggahan…" : editing ? "Simpan perubahan" : "Tambah studi kasus"}
            </Button>
            <Button asChild variant="outline">
              <Link to="/admin/portfolios">Batal</Link>
            </Button>
          </div>
        </form>
      )}
    </>
  )
}
