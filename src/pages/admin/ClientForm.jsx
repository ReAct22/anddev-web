import { useEffect, useState } from "react"
import { Link, useNavigate, useParams } from "react-router"
import { useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Skeleton } from "@/components/ui/skeleton"
import { ControlledSelect, FormField, PageHeader, UrlInput, applyServerErrors } from "@/components/admin/kit"
import { clientService } from "@/services"
import { CLIENT_SOURCES, CLIENT_STATUS, toOptions } from "@/lib/constants"
import { SERVICE_OPTIONS } from "@/data/services"
import { isValidUrl } from "@/lib/format"

const schema = z
  .object({
    name: z.string().trim().min(2, "Nama wajib diisi.").max(100, "Maksimal 100 karakter."),
    company: z.string().trim().max(100, "Maksimal 100 karakter.").optional(),
    email: z.union([z.literal(""), z.email("Format email belum benar.").max(150, "Maksimal 150 karakter.")]),
    phone: z.string().trim().max(30, "Maksimal 30 karakter.").optional(),
    service: z.string().min(1, "Pilih layanan."),
    source: z.string().min(1, "Pilih sumber."),
    website: z.string().trim().refine((v) => !v || isValidUrl(v), "URL harus diawali http:// atau https://"),
    status: z.string().min(1),
    notes: z.string().max(5000, "Maksimal 5000 karakter.").optional(),
  })
  .refine((v) => v.email || v.phone, { path: ["phone"], message: "Isi minimal nomor telepon atau email." })

const EMPTY = { name: "", company: "", email: "", phone: "", service: "website", source: "website", website: "", status: "lead", notes: "" }

export default function ClientForm() {
  const { id } = useParams()
  const editing = Boolean(id)
  const navigate = useNavigate()
  const [loadError, setLoadError] = useState(null)
  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting, isLoading },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: editing
      ? async () => {
          try {
            const { data } = await clientService.get(id)
            // Nilai null dari API dijadikan "" agar input tetap terkontrol
            return Object.fromEntries(Object.keys(EMPTY).map((k) => [k, data[k] ?? EMPTY[k]]))
          } catch (e) {
            setLoadError(e)
            return EMPTY
          }
        }
      : EMPTY,
  })
  const websiteValue = useWatch({ control, name: "website" })

  useEffect(() => {
    if (!editing) reset(EMPTY)
  }, [editing, reset])

  async function onSubmit(values) {
    try {
      if (editing) await clientService.update(id, values)
      else await clientService.create(values)
      toast.success(editing ? "Perubahan disimpan." : "Klien ditambahkan.")
      navigate("/admin/clients")
    } catch (err) {
      if (!applyServerErrors(err, setError)) toast.error(err.message)
    }
  }

  return (
    <>
      <PageHeader title={editing ? "Ubah klien" : "Tambah klien"} description="Data kontak dan status kerja sama." />
      {loadError ? (
        <p className="text-destructive">{loadError.status === 404 ? "Klien tidak ditemukan atau sudah dihapus." : loadError.message}</p>
      ) : isLoading ? (
        <Skeleton className="h-96 w-full max-w-3xl rounded-xl" />
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid max-w-3xl gap-4">
          <Card>
            <CardHeader>
              <CardTitle>Kontak</CardTitle>
              <CardDescription>Siapa yang dihubungi.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <FormField id="name" label="Nama" required error={errors.name?.message}>
                <Input id="name" {...register("name")} aria-invalid={!!errors.name} />
              </FormField>
              <FormField id="company" label="Perusahaan / usaha">
                <Input id="company" {...register("company")} />
              </FormField>
              <FormField id="phone" label="WhatsApp / telepon" error={errors.phone?.message}>
                <Input id="phone" type="tel" {...register("phone")} aria-invalid={!!errors.phone} />
              </FormField>
              <FormField id="email" label="Email" error={errors.email?.message}>
                <Input id="email" type="email" {...register("email")} aria-invalid={!!errors.email} />
              </FormField>
              <FormField id="website" label="Website" error={errors.website?.message} className="sm:col-span-2" hint="Website klien yang sudah ada, bila ada.">
                <UrlInput id="website" register={register("website")} value={websiteValue} onInvalid={() => setError("website", { message: "URL harus diawali http:// atau https://" })} />
              </FormField>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Kerja sama</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-3">
              <FormField id="service" label="Layanan" error={errors.service?.message}>
                <ControlledSelect control={control} name="service" options={SERVICE_OPTIONS} />
              </FormField>
              <FormField id="source" label="Sumber" error={errors.source?.message}>
                <ControlledSelect control={control} name="source" options={CLIENT_SOURCES} />
              </FormField>
              <FormField id="status" label="Status">
                <ControlledSelect control={control} name="status" options={toOptions(CLIENT_STATUS)} />
              </FormField>
              <FormField id="notes" label="Catatan internal" className="sm:col-span-3" hint="Hanya terlihat oleh admin.">
                <Textarea id="notes" rows={4} {...register("notes")} />
              </FormField>
            </CardContent>
          </Card>

          <div className="flex gap-2">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Menyimpan…" : editing ? "Simpan perubahan" : "Tambah klien"}
            </Button>
            <Button asChild variant="outline">
              <Link to="/admin/clients">Batal</Link>
            </Button>
          </div>
        </form>
      )}
    </>
  )
}
