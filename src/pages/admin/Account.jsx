import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { FormField, PageHeader, applyServerErrors } from "@/components/admin/kit"
import { authService } from "@/services"
import { useAuth } from "@/lib/auth"

const SANDI_KOSONG = { current_password: "", password: "", password_confirmation: "" }

export default function Account() {
  return (
    <>
      <PageHeader title="Akun saya" description="Nama, email login, dan kata sandi Anda." />
      <div className="grid max-w-3xl gap-4">
        <Profil />
        <KataSandi />
      </div>
    </>
  )
}

function Profil() {
  const { user, refresh } = useAuth()
  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { name: user.name, email: user.email } })

  async function onSubmit(values) {
    try {
      const { data } = await authService.updateProfile(values)
      reset({ name: data.name, email: data.email })
      refresh() // nama di sidebar ikut berubah
      toast.success("Profil disimpan.")
    } catch (e) {
      if (!applyServerErrors(e, setError)) toast.error(e.message)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Profil</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-4 sm:grid-cols-2">
          <FormField id="name" label="Nama" error={errors.name?.message} className="content-start">
            <Input id="name" autoComplete="name" {...register("name")} aria-invalid={!!errors.name} />
          </FormField>
          <FormField id="email" label="Email login" error={errors.email?.message} hint="Dipakai untuk masuk ke panel admin.">
            <Input id="email" type="email" autoComplete="username" {...register("email")} aria-invalid={!!errors.email} />
          </FormField>
          <div className="sm:col-span-2">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Menyimpan…" : "Simpan profil"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}

function KataSandi() {
  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: SANDI_KOSONG })

  async function onSubmit(values) {
    if (values.password !== values.password_confirmation) return setError("password_confirmation", { message: "Tidak sama dengan kata sandi baru." })
    try {
      await authService.updatePassword(values)
      reset(SANDI_KOSONG)
      toast.success("Kata sandi diganti.")
    } catch (e) {
      if (!applyServerErrors(e, setError)) toast.error(e.message)
    }
  }

  const wajib = { required: "Wajib diisi." }
  return (
    <Card>
      <CardHeader>
        <CardTitle>Ganti kata sandi</CardTitle>
        <CardDescription>Perangkat lain yang masih masuk dengan akun ini akan keluar.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-4 sm:grid-cols-2">
          <FormField
            id="current_password"
            label="Kata sandi sekarang"
            error={errors.current_password?.message}
            className="sm:col-span-2 sm:max-w-[calc(50%-0.5rem)]"
          >
            <Input
              id="current_password"
              type="password"
              autoComplete="current-password"
              {...register("current_password", wajib)}
              aria-invalid={!!errors.current_password}
            />
          </FormField>
          <FormField id="password" label="Kata sandi baru" error={errors.password?.message} hint="Minimal 8 karakter.">
            <Input
              id="password"
              type="password"
              autoComplete="new-password"
              {...register("password", { ...wajib, minLength: { value: 8, message: "Kata sandi minimal 8 karakter." } })}
              aria-invalid={!!errors.password}
            />
          </FormField>
          <FormField id="password_confirmation" label="Ulangi kata sandi baru" error={errors.password_confirmation?.message} className="content-start">
            <Input
              id="password_confirmation"
              type="password"
              autoComplete="new-password"
              {...register("password_confirmation", wajib)}
              aria-invalid={!!errors.password_confirmation}
            />
          </FormField>
          <div className="sm:col-span-2">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Menyimpan…" : "Ganti kata sandi"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
