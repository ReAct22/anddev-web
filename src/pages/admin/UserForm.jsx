import { useState } from "react"
import { Link, Navigate, useNavigate, useParams } from "react-router"
import { Controller, useForm, useWatch } from "react-hook-form"
import { toast } from "sonner"
import { Dices } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { Switch } from "@/components/ui/switch"
import { ControlledSelect, FormField, PageHeader, applyServerErrors } from "@/components/admin/kit"
import { userService } from "@/services"
import { useAuth } from "@/lib/auth"
import { MODULES, MODULE_GROUPS } from "@/lib/admin-menu"
import { ROLES, toOptions } from "@/lib/constants"

const KOSONG = { name: "", email: "", role: "staff", permissions: [], is_active: true, password: "" }

// Tanpa huruf yang mirip (0/O, 1/l/I) karena sering disalin dengan tangan
const HURUF = "abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789"
function sandiAcak(panjang = 14) {
  // Buang nilai di atas kelipatan terakhir supaya semua huruf berpeluang sama
  const batas = 256 - (256 % HURUF.length)
  let hasil = ""
  while (hasil.length < panjang) {
    const [b] = crypto.getRandomValues(new Uint8Array(1))
    if (b < batas) hasil += HURUF[b % HURUF.length]
  }
  return hasil
}

export default function UserForm() {
  const { id } = useParams()
  const { user } = useAuth()
  const editing = Boolean(id)
  const navigate = useNavigate()
  const [loadError, setLoadError] = useState(null)
  const {
    register,
    control,
    handleSubmit,
    setError,
    setValue,
    formState: { errors, isSubmitting, isLoading },
  } = useForm({
    defaultValues: editing
      ? async () => {
          try {
            const { data } = await userService.get(id)
            // Izin admin = semua modul. Jangan ikut tercentang bila perannya diturunkan jadi staf
            return { ...KOSONG, ...data, permissions: data.role === "admin" ? [] : data.permissions }
          } catch (e) {
            setLoadError(e)
            return KOSONG
          }
        }
      : KOSONG,
  })
  const role = useWatch({ control, name: "role" })

  // Akun sendiri tidak diubah dari sini supaya admin tidak mengunci dirinya
  if (editing && String(user.id) === id) return <Navigate to="/admin/account" replace />

  async function onSubmit(values) {
    try {
      if (editing) await userService.update(id, values)
      else await userService.create(values)
      toast.success(editing ? "Akun disimpan." : `Akun ${values.name} dibuat.`)
      navigate("/admin/users")
    } catch (err) {
      if (!applyServerErrors(err, setError)) toast.error(err.message)
    }
  }

  const judul = <PageHeader title={editing ? "Ubah akun" : "Tambah akun"} />
  if (loadError)
    return (
      <>
        {judul}
        <p className="text-destructive">{loadError.status === 404 ? "Akun tidak ditemukan atau sudah dihapus." : loadError.message}</p>
      </>
    )
  if (isLoading)
    return (
      <>
        {judul}
        <Skeleton className="h-96 w-full max-w-3xl rounded-xl" />
      </>
    )

  return (
    <>
      {judul}
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid max-w-3xl gap-4">
        <Card>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <FormField id="name" label="Nama" required error={errors.name?.message}>
              <Input id="name" autoComplete="off" {...register("name", { required: "Nama wajib diisi." })} aria-invalid={!!errors.name} />
            </FormField>
            <FormField id="email" label="Email login" required error={errors.email?.message}>
              <Input id="email" type="email" autoComplete="off" {...register("email", { required: "Email wajib diisi." })} aria-invalid={!!errors.email} />
            </FormField>
            <FormField
              id="password"
              label={editing ? "Kata sandi baru" : "Kata sandi"}
              required={!editing}
              error={errors.password?.message}
              className="sm:col-span-2"
              hint={
                editing
                  ? "Kosongkan bila tidak diganti. Bila diganti, orang ini harus masuk lagi di semua perangkatnya."
                  : "Minimal 8 karakter. Salin sekarang dan kirim ke orangnya, karena tidak bisa dilihat lagi setelah disimpan."
              }
            >
              <div className="flex gap-2">
                <Input
                  id="password"
                  autoComplete="new-password"
                  spellCheck={false}
                  className="font-mono"
                  {...register("password", {
                    required: editing ? false : "Kata sandi wajib diisi.",
                    minLength: { value: 8, message: "Kata sandi minimal 8 karakter." },
                  })}
                  aria-invalid={!!errors.password}
                />
                <Button type="button" variant="outline" onClick={() => setValue("password", sandiAcak(), { shouldValidate: true })}>
                  <Dices /> Buat acak
                </Button>
              </div>
            </FormField>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Hak akses</CardTitle>
            <CardDescription>
              {role === "admin"
                ? "Admin bisa membuka semua bagian dan mengelola akun lain."
                : "Staf hanya melihat bagian yang dicentang, dan bisa menambah, mengubah, serta menghapus isinya."}
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-6">
            <FormField id="role" label="Peran" error={errors.role?.message} className="sm:max-w-xs">
              <ControlledSelect control={control} name="role" options={toOptions(ROLES)} />
            </FormField>
            {role === "staff" && (
              <Controller control={control} name="permissions" render={({ field }) => <PilihModul value={field.value} onChange={field.onChange} />} />
            )}
            <Controller
              control={control}
              name="is_active"
              render={({ field }) => (
                <div className="flex items-center justify-between gap-4 rounded-lg border p-3">
                  <div>
                    <label htmlFor="is_active" className="text-sm font-medium">
                      Akun aktif
                    </label>
                    <p className="text-xs text-muted-foreground">Bila dimatikan, orang ini langsung keluar dan tidak bisa masuk sampai diaktifkan lagi.</p>
                  </div>
                  <Switch id="is_active" checked={field.value} onCheckedChange={field.onChange} />
                </div>
              )}
            />
          </CardContent>
        </Card>

        <div className="flex gap-2">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Menyimpan…" : editing ? "Simpan perubahan" : "Buat akun"}
          </Button>
          <Button asChild variant="outline">
            <Link to="/admin/users">Batal</Link>
          </Button>
        </div>
      </form>
    </>
  )
}

function PilihModul({ value, onChange }) {
  const semua = value.length === MODULES.length
  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">
          {value.length ? `${value.length} dari ${MODULES.length} bagian dipilih` : "Belum ada yang dipilih. Akun ini hanya akan melihat Dashboard kosong."}
        </p>
        <Button type="button" variant="ghost" size="sm" onClick={() => onChange(semua ? [] : MODULES.map((m) => m.module))}>
          {semua ? "Kosongkan" : "Pilih semua"}
        </Button>
      </div>
      <div className="grid gap-6 sm:grid-cols-3">
        {MODULE_GROUPS.map((g) => (
          <fieldset key={g.label} className="grid content-start gap-3">
            <legend className="mb-3 text-sm font-medium">{g.label}</legend>
            {g.items.map((m) => (
              <label key={m.module} className="flex items-center gap-2 text-sm">
                <Checkbox
                  checked={value.includes(m.module)}
                  onCheckedChange={(on) => onChange(on ? [...value, m.module] : value.filter((x) => x !== m.module))}
                />
                {m.label}
              </label>
            ))}
          </fieldset>
        ))}
      </div>
    </div>
  )
}
