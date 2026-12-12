import { useEffect, useState } from "react"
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

const schema = z
  .object({
    client_id: z.coerce.number({ message: "Pilih klien." }).int().positive("Pilih klien."),
    project_id: z.union([z.literal(""), z.coerce.number().int().positive()]).optional(),
    issue_date: z.string().min(1, "Isi tanggal terbit."),
    due_date: z.string().min(1, "Isi jatuh tempo."),
    status: z.string(),
    notes: z.string().max(2000, "Maksimal 2000 karakter.").optional(),
    items: z
      .array(
        z.object({
          description: z.string().trim().min(1, "Isi deskripsi.").max(255, "Maksimal 255 karakter."),
          qty: z.coerce.number().int("Qty harus bilangan bulat.").min(1, "Qty minimal 1."),
          price: z.coerce.number().int("Harga tanpa desimal.").min(0, "Harga tidak boleh negatif."),
        }),
      )
      .min(1, "Tambahkan minimal satu item.")
      .max(100, "Maksimal 100 item."),
  })
  .refine((v) => v.due_date >= v.issue_date, { path: ["due_date"], message: "Jatuh tempo tidak boleh sebelum tanggal terbit." })

// Tanggal lokal (WIB), bukan UTC: toISOString() memberi tanggal kemarin sebelum pukul 07.00
const localDate = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
const today = () => localDate(new Date())
const plusDays = (n) => {
  const d = new Date()
  d.setDate(d.getDate() + n)
  return localDate(d)
}
const ITEM_KEYS = ["description", "qty", "price"]

export default function InvoiceForm() {
  const { id } = useParams()
  const [search] = useSearchParams()
  const editing = Boolean(id)
  const navigate = useNavigate()
  const clients = useFetch(() => clientService.options(), [])
  const projects = useFetch(() => projectService.list({ per_page: 100 }), [])

  const presetProject = search.get("project")
  const [loadError, setLoadError] = useState(null)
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
          try {
            const { data } = await invoiceService.get(id)
            return {
              client_id: data.client ? data.client_id : "",
              project_id: data.project_id ?? "",
              issue_date: data.issue_date ?? "",
              due_date: data.due_date ?? "",
              status: data.status,
              notes: data.notes ?? "",
              items: (data.items ?? []).map((it) => Object.fromEntries(ITEM_KEYS.map((k) => [k, it[k]]))),
            }
          } catch (e) {
            setLoadError(e)
            return { items: [] }
          }
        }
      : async () => {
          let client_id = ""
          let project_id = ""
          if (presetProject) {
            try {
              const { data } = await projectService.get(presetProject)
              client_id = data.client_id ?? ""
              project_id = data.id
            } catch {
              // Proyek tidak ditemukan: buka form kosong saja
            }
          }
          return { client_id, project_id, issue_date: today(), due_date: plusDays(14), status: "draft", notes: "", items: [{ description: "", qty: 1, price: 0 }] }
        },
  })
  const items = useFieldArray({ control, name: "items" })
  const watchedItems = useWatch({ control, name: "items" }) ?? []
  const clientId = useWatch({ control, name: "client_id" })
  const total = watchedItems.reduce((s, i) => s + (Number(i?.qty) || 0) * (Number(i?.price) || 0), 0)

  const projectOptions = (projects.data ?? []).filter((p) => !clientId || String(p.client_id) === String(clientId)).map((p) => ({ value: p.id, label: p.title }))
  const projectId = useWatch({ control, name: "project_id" })

  // API menolak proyek milik klien lain (422): kosongkan proyek bila klien diganti
  useEffect(() => {
    if (!projectId || !projects.data) return
    const p = projects.data.find((x) => String(x.id) === String(projectId))
    if (p && clientId && String(p.client_id) !== String(clientId)) setValue("project_id", "")
  }, [clientId, projectId, projects.data, setValue])

  // Pesan error item pertama (validasi lokal atau 422 "items.0.qty" dari API)
  const itemError =
    errors.items?.root?.message ||
    errors.items?.message ||
    (Array.isArray(errors.items) ? errors.items.flatMap((e) => (e ? ITEM_KEYS.map((k) => e[k]?.message) : [])).find(Boolean) : undefined)

  async function onSubmit(values) {
    try {
      const payload = { ...values, project_id: values.project_id || null, notes: values.notes ?? "" }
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
      {loadError ? (
        <p className="text-destructive">{loadError.status === 404 ? "Invoice tidak ditemukan atau sudah dihapus." : loadError.message}</p>
      ) : isLoading ? (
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
              <FormField id="project_id" label="Proyek (opsional)" error={errors.project_id?.message}>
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
                <div key={f.id} className="grid grid-cols-[4rem_1fr_2.25rem] gap-2 border-b pb-3 sm:grid-cols-[1fr_5rem_9rem_2.25rem] sm:border-0 sm:pb-0">
                  <Input className="col-span-3 sm:col-span-1" {...register(`items.${i}.description`)} placeholder="Mis. Uang muka 50%" aria-label="Deskripsi" aria-invalid={!!errors.items?.[i]?.description} />
                  <Input type="number" min={1} step={1} {...register(`items.${i}.qty`)} aria-label="Qty" aria-invalid={!!errors.items?.[i]?.qty} />
                  <Input type="number" min={0} step={1} {...register(`items.${i}.price`)} aria-label="Harga" aria-invalid={!!errors.items?.[i]?.price} />
                  <Button type="button" variant="ghost" size="icon" disabled={items.fields.length === 1} onClick={() => items.remove(i)} aria-label="Hapus item">
                    <X />
                  </Button>
                </div>
              ))}
              {itemError && <p className="text-sm text-destructive">{itemError}</p>}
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
              <FormField id="notes" label="Catatan" hint="Tampil di invoice, mis. syarat pembayaran." error={errors.notes?.message}>
                <Textarea id="notes" rows={3} {...register("notes")} />
              </FormField>
            </CardContent>
          </Card>

          <div className="flex flex-wrap gap-2">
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
