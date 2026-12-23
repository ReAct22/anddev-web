import { useState } from "react"
import { Link, useNavigate, useParams, useSearchParams } from "react-router"
import { Controller, useFieldArray, useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"
import { Plus, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Checkbox } from "@/components/ui/checkbox"
import { Skeleton } from "@/components/ui/skeleton"
import { ControlledSelect, FormField, PageHeader, UrlInput, applyServerErrors } from "@/components/admin/kit"
import { useFetch } from "@/hooks/use-fetch"
import { useAuth } from "@/lib/auth"
import { clientService, projectService } from "@/services"
import { PROJECT_STATUS, toOptions } from "@/lib/constants"
import { SERVICE_OPTIONS } from "@/data/services"
import { isValidUrl } from "@/lib/format"

const schema = z
  .object({
    title: z.string().trim().min(3, "Judul minimal 3 karakter.").max(150, "Maksimal 150 karakter."),
    client_id: z.coerce.number({ message: "Pilih klien." }).int().positive("Pilih klien."),
    service: z.string().min(1),
    status: z.string().min(1),
    progress: z.coerce.number().int().min(0).max(100, "Maksimal 100."),
    start_date: z.string().optional(),
    due_date: z.string().optional(),
    budget: z.coerce.number().int("Nilai harus bilangan bulat.").min(0, "Tidak boleh negatif.").optional(),
    url: z.string().trim().refine((v) => !v || isValidUrl(v), "URL harus diawali http:// atau https://"),
    url_visible: z.boolean(),
    description: z.string().max(5000, "Maksimal 5000 karakter.").optional(),
    milestones: z
      .array(z.object({ title: z.string().trim().min(1, "Isi judul tahap.").max(150, "Maksimal 150 karakter."), done: z.boolean() }))
      .max(100, "Maksimal 100 tahap."),
  })
  .refine((v) => !v.start_date || !v.due_date || v.due_date >= v.start_date, { path: ["due_date"], message: "Tenggat harus setelah tanggal mulai." })
  .refine((v) => !v.url_visible || v.url, { path: ["url_visible"], message: "Isi URL proyek dulu sebelum ditampilkan ke klien." })

const EMPTY = {
  title: "",
  client_id: "",
  service: "website",
  status: "planning",
  progress: 0,
  start_date: "",
  due_date: "",
  budget: 0,
  url: "",
  url_visible: false,
  description: "",
  milestones: [],
}

export default function ProjectForm() {
  const { id } = useParams()
  const { can } = useAuth()
  const [search] = useSearchParams()
  const editing = Boolean(id)
  const navigate = useNavigate()
  const clients = useFetch(() => clientService.options(), [])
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
            const { data } = await projectService.get(id)
            // null dari API (tanggal kosong, klien terhapus) dijadikan "" agar input tetap terkontrol
            const values = Object.fromEntries(Object.keys(EMPTY).map((k) => [k, data[k] ?? EMPTY[k]]))
            return { ...values, client_id: data.client ? data.client_id : "" }
          } catch (e) {
            setLoadError(e)
            return EMPTY
          }
        }
      : { ...EMPTY, client_id: search.get("client") ?? "" },
  })
  const urlValue = useWatch({ control, name: "url" })
  const milestones = useFieldArray({ control, name: "milestones" })

  async function onSubmit(values) {
    try {
      const payload = { ...values, start_date: values.start_date || null, due_date: values.due_date || null, budget: values.budget || 0 }
      const res = editing ? await projectService.update(id, payload) : await projectService.create(payload)
      toast.success(editing ? "Perubahan disimpan." : "Proyek dibuat.")
      navigate(`/admin/projects/${res.data.id}`)
    } catch (err) {
      if (!applyServerErrors(err, setError)) toast.error(err.message)
    }
  }

  const clientOptions = (clients.data ?? []).map((c) => ({ value: c.id, label: c.company && c.company !== c.name ? `${c.name} · ${c.company}` : c.name }))

  return (
    <>
      <PageHeader title={editing ? "Ubah proyek" : "Proyek baru"} description="Informasi proyek, tautan, dan tahapan." />
      {loadError ? (
        <p className="text-destructive">{loadError.status === 404 ? "Proyek tidak ditemukan atau sudah dihapus." : loadError.message}</p>
      ) : isLoading ? (
        <Skeleton className="h-96 w-full max-w-3xl rounded-xl" />
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid max-w-3xl gap-4">
          <Card>
            <CardHeader>
              <CardTitle>Informasi</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <FormField id="title" label="Judul proyek" required error={errors.title?.message} className="sm:col-span-2">
                <Input id="title" {...register("title")} aria-invalid={!!errors.title} />
              </FormField>
              <FormField id="client_id" label="Klien" required error={errors.client_id?.message} hint={can("clients") && <Link to="/admin/clients/new" className="underline">+ Tambah klien baru</Link>}>
                <ControlledSelect control={control} name="client_id" options={clientOptions} placeholder={clients.loading ? "Memuat…" : "Pilih klien"} />
              </FormField>
              <FormField id="service" label="Layanan">
                <ControlledSelect control={control} name="service" options={SERVICE_OPTIONS} />
              </FormField>
              <FormField id="status" label="Status">
                <ControlledSelect control={control} name="status" options={toOptions(PROJECT_STATUS)} />
              </FormField>
              <FormField id="progress" label="Progres (%)" error={errors.progress?.message}>
                <Input id="progress" type="number" min={0} max={100} {...register("progress")} />
              </FormField>
              <FormField id="start_date" label="Mulai" error={errors.start_date?.message}>
                <Input id="start_date" type="date" {...register("start_date")} />
              </FormField>
              <FormField id="due_date" label="Tenggat" error={errors.due_date?.message}>
                <Input id="due_date" type="date" {...register("due_date")} />
              </FormField>
              <FormField id="budget" label="Nilai proyek (Rp)" hint="Hanya untuk admin." error={errors.budget?.message}>
                <Input id="budget" type="number" min={0} step={1000} {...register("budget")} />
              </FormField>
              <FormField id="description" label="Deskripsi" className="sm:col-span-2" hint="Terlihat oleh klien di portal." error={errors.description?.message}>
                <Textarea id="description" rows={3} {...register("description")} />
              </FormField>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Tautan proyek</CardTitle>
              <CardDescription>Staging atau produksi. Bisa ditampilkan ke klien di portal.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4">
              <FormField id="url" label="URL proyek" error={errors.url?.message}>
                <UrlInput id="url" register={register("url")} value={urlValue} onInvalid={() => setError("url", { message: "URL harus diawali http:// atau https://" })} />
              </FormField>
              <Controller
                control={control}
                name="url_visible"
                render={({ field }) => (
                  <div className="flex items-start justify-between gap-4 rounded-lg border p-3">
                    <div>
                      <label htmlFor="url_visible" className="text-sm font-medium">
                        Tampilkan ke klien
                      </label>
                      <p className="text-xs text-muted-foreground">Klien bisa membuka URL ini dari portal proyek.</p>
                      {errors.url_visible && <p className="mt-1 text-sm text-destructive">{errors.url_visible.message}</p>}
                    </div>
                    <Switch id="url_visible" checked={field.value} onCheckedChange={field.onChange} />
                  </div>
                )}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Tahapan</CardTitle>
              <CardDescription>Ditampilkan sebagai checklist di portal klien.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-2">
              {milestones.fields.map((f, i) => (
                <div key={f.id} className="flex items-center gap-2">
                  <Controller
                    control={control}
                    name={`milestones.${i}.done`}
                    render={({ field }) => <Checkbox checked={field.value} onCheckedChange={(v) => field.onChange(!!v)} aria-label="Selesai" />}
                  />
                  <Input {...register(`milestones.${i}.title`)} placeholder={`Tahap ${i + 1}`} aria-invalid={!!errors.milestones?.[i]?.title} />
                  <Button type="button" variant="ghost" size="icon" onClick={() => milestones.remove(i)} aria-label="Hapus tahap">
                    <X />
                  </Button>
                </div>
              ))}
              {errors.milestones?.root && <p className="text-sm text-destructive">{errors.milestones.root.message}</p>}
              {errors.milestones?.message && <p className="text-sm text-destructive">{errors.milestones.message}</p>}
              <Button type="button" variant="outline" className="justify-self-start" onClick={() => milestones.append({ title: "", done: false })}>
                <Plus /> Tambah tahap
              </Button>
            </CardContent>
          </Card>

          <div className="flex gap-2">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Menyimpan…" : editing ? "Simpan perubahan" : "Buat proyek"}
            </Button>
            <Button asChild variant="outline">
              <Link to={editing ? `/admin/projects/${id}` : "/admin/projects"}>Batal</Link>
            </Button>
          </div>
        </form>
      )}
    </>
  )
}
