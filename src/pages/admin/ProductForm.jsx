import { useState } from "react"
import { Link, useNavigate, useParams } from "react-router"
import { Controller, useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Skeleton } from "@/components/ui/skeleton"
import { FormField, PageHeader, applyServerErrors } from "@/components/admin/kit"
import { ImageField } from "@/components/admin/image-field"
import { productService } from "@/services"
import { formatRupiah, isValidUrl } from "@/lib/format"

// Aturan sama dengan README-API.md §Produk
const schema = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 karakter.").max(150, "Maksimal 150 karakter."),
  slug: z
    .string()
    .trim()
    .max(160, "Maksimal 160 karakter.")
    .refine((v) => !v || /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v), "Hanya huruf kecil, angka, dan tanda hubung, mis. paket-website."),
  summary: z.string().trim().max(255, "Maksimal 255 karakter."),
  description: z.string().max(10000, "Maksimal 10.000 karakter."),
  price: z.coerce.number({ message: "Isi harga." }).int("Harga tanpa desimal.").min(0, "Tidak boleh negatif."),
  image_url: z.string().trim().refine((v) => !v || isValidUrl(v), "URL harus diawali http:// atau https://"),
  status: z.enum(["draft", "published"]),
  sort_order: z.coerce.number().int("Harus bilangan bulat.").min(0, "Minimal 0.").max(65535, "Maksimal 65535."),
})

const EMPTY = { name: "", slug: "", summary: "", description: "", price: 0, image_url: "", status: "draft", sort_order: 0 }

export default function ProductForm() {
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
            const { data } = await productService.get(id)
            return Object.fromEntries(Object.keys(EMPTY).map((k) => [k, data[k] ?? EMPTY[k]]))
          } catch (e) {
            setLoadError(e)
            return EMPTY
          }
        }
      : EMPTY,
  })
  const [uploading, setUploading] = useState(false)
  const price = useWatch({ control, name: "price" })

  async function onSubmit(values) {
    try {
      // Slug kosong tidak dikirim: saat membuat, server membuatnya dari nama; saat mengubah, slug lama dipertahankan
      const payload = values.slug ? values : { ...values, slug: undefined }
      if (editing) await productService.update(id, payload)
      else await productService.create(payload)
      toast.success(editing ? "Perubahan disimpan." : "Produk ditambahkan.")
      navigate("/admin/products")
    } catch (err) {
      if (!applyServerErrors(err, setError)) toast.error(err.message)
    }
  }

  return (
    <>
      <PageHeader title={editing ? "Ubah produk" : "Produk baru"} description="Tampil di halaman Produk website bila statusnya Tayang." />
      {loadError ? (
        <p className="text-destructive">{loadError.status === 404 ? "Produk tidak ditemukan atau sudah dihapus." : loadError.message}</p>
      ) : isLoading ? (
        <Skeleton className="h-96 w-full max-w-3xl rounded-xl" />
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid max-w-3xl gap-4">
          <Card>
            <CardHeader>
              <CardTitle>Informasi</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <FormField id="name" label="Nama produk" required error={errors.name?.message} className="sm:col-span-2">
                <Input id="name" {...register("name")} aria-invalid={!!errors.name} />
              </FormField>
              <FormField
                id="slug"
                label="Slug"
                error={errors.slug?.message}
                hint={editing ? "Tidak ikut berubah saat nama diubah." : "Kosongkan agar dibuat otomatis dari nama."}
              >
                <Input id="slug" placeholder="paket-website" {...register("slug")} aria-invalid={!!errors.slug} />
              </FormField>
              <FormField id="price" label="Harga (Rp)" required error={errors.price?.message} hint={Number(price) > 0 ? formatRupiah(price) : 'Isi 0 untuk menampilkan "Hubungi kami".'}>
                <Input id="price" type="number" min={0} step={1000} {...register("price")} aria-invalid={!!errors.price} />
              </FormField>
              <FormField id="summary" label="Ringkasan" error={errors.summary?.message} className="sm:col-span-2" hint="Satu kalimat di bawah nama produk.">
                <Input id="summary" {...register("summary")} aria-invalid={!!errors.summary} />
              </FormField>
              <FormField
                id="description"
                label="Deskripsi"
                error={errors.description?.message}
                className="sm:col-span-2"
                hint='Baris yang diawali "- " tampil sebagai daftar fitur bercentang.'
              >
                <Textarea id="description" rows={7} placeholder={"- Fitur pertama\n- Fitur kedua"} {...register("description")} aria-invalid={!!errors.description} />
              </FormField>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Tampilan</CardTitle>
              <CardDescription>Gambar, urutan, dan status tayang.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <FormField id="image_url" label="Gambar" error={errors.image_url?.message} className="sm:col-span-2" hint="Unggah gambar, atau tempel URL https:// gambar yang sudah online. Kosongkan bila tidak ada.">
                <Controller
                  control={control}
                  name="image_url"
                  render={({ field }) => <ImageField folder="products" value={field.value} onChange={field.onChange} invalid={!!errors.image_url} onBusyChange={setUploading} />}
                />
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
                      <p className="text-xs text-muted-foreground">{field.value === "published" ? "Terlihat publik." : "Draf, hanya admin."}</p>
                    </div>
                    <Switch id="status" checked={field.value === "published"} onCheckedChange={(v) => field.onChange(v ? "published" : "draft")} />
                  </div>
                )}
              />
            </CardContent>
          </Card>

          <div className="flex gap-2">
            <Button type="submit" disabled={isSubmitting || uploading}>
              {isSubmitting ? "Menyimpan…" : uploading ? "Menunggu unggahan…" : editing ? "Simpan perubahan" : "Tambah produk"}
            </Button>
            <Button asChild variant="outline">
              <Link to="/admin/products">Batal</Link>
            </Button>
          </div>
        </form>
      )}
    </>
  )
}
