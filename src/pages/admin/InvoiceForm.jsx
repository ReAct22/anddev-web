import { Link, useNavigate, useParams, useSearchParams } from "react-router"
import { useFieldArray, useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"
import { Plus, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Skeleton } from "@/components/ui/skeleton"
import { ControlledSelect, FormField, PageHeader, applyServerErrors } from "@/components/admin/kit"
import { useFetch } from "@/hooks/use-fetch"
import { clientService, invoiceService, projectService } from "@/services"
import { INVOICE_STATUS, toOptions } from "@/lib/constants"
import { formatRupiah } from "@/lib/format"

const schema = z.object({
  client_id: z.coerce.number({ message: "Pilih klien." }).int().positive("Pilih klien."),
  project_id: z.union([z.literal(""), z.coerce.number().int().positive()]).optional(),
  issue_date: z.string().min(1, "Isi tanggal terbit."),
  due_date: z.string().min(1, "Isi jatuh tempo."),
  status: z.string(),
  notes: z.string().optional(),
  items: z
    .array(
      z.object({
        description: z.string().trim().min(1, "Isi deskripsi."),
        qty: z.coerce.number().positive("Min. 1"),
        price: z.coerce.number().min(0),
      }),
    )
    .min(1, "Tambahkan minimal satu item."),
})

const today = () => new Date().toISOString().slice(0, 10)
const plusDays = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10)

export default function InvoiceForm() {
  const { id } = useParams()
  const [search] = useSearchParams()
  const editing = Boolean(id)
  const navigate = useNavigate()
  const clients = useFetch(() => clientService.options(), [])
  const projects = useFetch(() => projectService.list({ per_page: 100 }), [])

  const presetProject = search.get("project")
  const {
    register,
    control,
    handleSubmit,
    setError,
    setValue,
    formState: { errors, isSubmitting, isLoading },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: editing
      ? async () => {
          const { data } = await invoiceService.get(id)
          return { ...data, project_id: data.project_id ?? "", notes: data.notes ?? "" }
        }
      : async () => {
          let client_id = ""
          if (presetProject) client_id = (await projectService.get(presetProject)).data.client_id
          return { client_id, project_id: presetProject ?? "", issue_date: today(), due_date: plusDays(14), status: "draft", notes: "", items: [{ description: "", qty: 1, price: 0 }] }
        },
  })
  const items = useFieldArray({ control, name: "items" })
  const watchedItems = useWatch({ control, name: "items" }) ?? []
  const clientId = useWatch({ control, name: "client_id" })
  const total = watchedItems.reduce((s, i) => s + (Number(i?.qty) || 0) * (Number(i?.price) || 0), 0)

  const projectOptions = (projects.data ?? []).filter((p) => !clientId || String(p.client_id) === String(clientId)).map((p) => ({ value: p.id, label: p.title }))

  async function onSubmit(values) {
    try {
      const payload = { ...values, project_id: values.project_id || null }
      const res = editing ? await invoiceService.update(id, payload) : await invoiceService.create(payload)
      toast.success(editing ? "Invoice disimpan." : `Invoice ${res.data.number} dibuat.`)
      navigate("/admin/invoices")
    } catch (err) {
      if (!applyServerErrors(err, setError)) toast.error(err.message)
    }
  }

  return (
    <>
      <PageHeader
        title={editing ? "Ubah invoice" : "Invoice baru"}
        actions={
          editing && (
            <Button asChild variant="outline">
              <Link to={`/admin/invoices/${id}/print`}>Lihat versi cetak</Link>
            </Button>
          )
        }
      />
      {isLoading ? (
        <Skeleton className="h-96 w-full max-w-3xl rounded-xl" />
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid max-w-3xl gap-4">
          <Card>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <FormField id="client_id" label="Klien" required error={errors.client_id?.message}>
                <ControlledSelect
                  control={control}
                  name="client_id"
                  options={(clients.data ?? []).map((c) => ({ value: c.id, label: c.name }))}
                  placeholder="Pilih klien"
                />
              </FormField>
              <FormField id="project_id" label="Proyek (opsional)">
                <ControlledSelect control={control} name="project_id" options={projectOptions} noneLabel="Tanpa proyek" />
              </FormField>
              <FormField id="issue_date" label="Tanggal terbit" error={errors.issue_date?.message}>
                <Input id="issue_date" type="date" {...register("issue_date")} />
              </FormField>
              <FormField id="due_date" label="Jatuh tempo" error={errors.due_date?.message}>
                <Input id="due_date" type="date" {...register("due_date")} />
              </FormField>
              <FormField id="status" label="Status">
                <ControlledSelect control={control} name="status" options={toOptions(INVOICE_STATUS)} />
              </FormField>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Item</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-2">
              <div className="hidden grid-cols-[1fr_5rem_9rem_2.25rem] gap-2 text-xs text-muted-foreground sm:grid">
                <span>Deskripsi</span>
                <span>Qty</span>
                <span>Harga (Rp)</span>
              </div>
              {items.fields.map((f, i) => (
                <div key={f.id} className="grid grid-cols-[1fr_5rem_9rem_2.25rem] gap-2">
                  <Input {...register(`items.${i}.description`)} placeholder="Mis. Uang muka 50%" aria-label="Deskripsi" aria-invalid={!!errors.items?.[i]?.description} />
                  <Input type="number" min={1} {...register(`items.${i}.qty`)} aria-label="Qty" />
                  <Input type="number" min={0} step={1000} {...register(`items.${i}.price`)} aria-label="Harga" />
                  <Button type="button" variant="ghost" size="icon" disabled={items.fields.length === 1} onClick={() => items.remove(i)} aria-label="Hapus item">
                    <X />
                  </Button>
                </div>
              ))}
              {errors.items?.root && <p className="text-sm text-destructive">{errors.items.root.message}</p>}
              <div className="flex items-center justify-between pt-2">
                <Button type="button" variant="outline" onClick={() => items.append({ description: "", qty: 1, price: 0 })}>
                  <Plus /> Tambah item
                </Button>
                <div className="text-right">
                  <div className="text-xs text-muted-foreground">Total</div>
                  <div className="font-heading text-xl font-bold tabular-nums">{formatRupiah(total)}</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <FormField id="notes" label="Catatan" hint="Tampil di invoice, mis. syarat pembayaran.">
                <Textarea id="notes" rows={3} {...register("notes")} />
              </FormField>
            </CardContent>
          </Card>

          <div className="flex gap-2">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Menyimpan…" : "Simpan invoice"}
            </Button>
            {!editing && (
              <Button
                type="button"
                variant="outline"
                disabled={isSubmitting}
                onClick={() => {
                  setValue("status", "sent")
                  handleSubmit(onSubmit)()
                }}
              >
                Simpan & tandai terkirim
              </Button>
            )}
            <Button asChild variant="ghost">
              <Link to="/admin/invoices">Batal</Link>
            </Button>
          </div>
        </form>
      )}
    </>
  )
}
