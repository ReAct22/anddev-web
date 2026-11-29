import { useState } from "react"
import { Controller, useForm } from "react-hook-form"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { FormField, PageHeader, applyServerErrors } from "@/components/admin/kit"
import { settingService } from "@/services"
import { useAuth } from "@/lib/auth"
import { USE_MOCK, API_URL } from "@/lib/api"
import { resetMock } from "@/mocks/db"

const NOTIFS = [
  { key: "email_on_inquiry", label: "Email saat ada inquiry baru", hint: "Dikirim ke email bisnis." },
  { key: "wa_on_inquiry", label: "WhatsApp saat ada inquiry baru", hint: "Dikirim ke nomor WhatsApp bisnis (butuh gateway WA di backend)." },
  { key: "weekly_report", label: "Ringkasan mingguan", hint: "Setiap Senin pagi." },
]

export default function Settings() {
  const { refresh } = useAuth()
  const [loadError, setLoadError] = useState(null)
  const {
    register,
    control,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting, isLoading },
  } = useForm({
    defaultValues: async () => {
      try {
        return (await settingService.get()).data
      } catch (e) {
        setLoadError(e)
        return {}
      }
    },
  })
  const err = (path) => path.split(".").reduce((o, k) => o?.[k], errors)?.message

  async function onSubmit(values) {
    try {
      const res = await settingService.update(values)
      if (res?.data) reset(res.data) // nilai yang dinormalkan server, mis. prefix huruf besar
      if (!USE_MOCK) refresh() // nama/email admin di sidebar ikut berubah
      toast.success("Pengaturan disimpan.")
    } catch (e) {
      if (!applyServerErrors(e, setError)) toast.error(e.message)
    }
  }

  if (isLoading) return <Skeleton className="h-96 max-w-3xl rounded-xl" />
  if (loadError) return <p className="text-destructive">{loadError.message}</p>

  return (
    <>
      <PageHeader title="Pengaturan" description="Profil, kontak bisnis, invoice, dan notifikasi." />
      <form onSubmit={handleSubmit(onSubmit)} className="max-w-3xl">
        <Tabs defaultValue="profile">
          <TabsList className="mb-4">
            <TabsTrigger value="profile">Profil</TabsTrigger>
            <TabsTrigger value="business">Bisnis</TabsTrigger>
            <TabsTrigger value="invoice">Invoice</TabsTrigger>
            <TabsTrigger value="notifications">Notifikasi</TabsTrigger>
            <TabsTrigger value="system">Sistem</TabsTrigger>
          </TabsList>

          <TabsContent value="profile">
            <Card>
              <CardHeader>
                <CardTitle>Profil admin</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-4 sm:grid-cols-2">
                <FormField id="pname" label="Nama" error={err("profile.name")}>
                  <Input id="pname" {...register("profile.name")} />
                </FormField>
                <FormField id="pemail" label="Email login" error={err("profile.email")} hint="Dipakai untuk masuk ke panel admin.">
                  <Input id="pemail" type="email" {...register("profile.email")} />
                </FormField>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="business">
            <Card>
              <CardHeader>
                <CardTitle>Kontak bisnis</CardTitle>
                <CardDescription>Dipakai di invoice dan notifikasi. Kontak di website publik diatur di src/config/site.js.</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4 sm:grid-cols-2">
                <FormField id="bwa" label="WhatsApp" hint="Format 628xxxxxxxxxx" error={err("business.whatsapp")}>
                  <Input id="bwa" {...register("business.whatsapp")} />
                </FormField>
                <FormField id="bemail" label="Email bisnis" hint="Tujuan notifikasi inquiry & laporan mingguan." error={err("business.email")}>
                  <Input id="bemail" type="email" {...register("business.email")} />
                </FormField>
                <FormField id="bhours" label="Jam respon" error={err("business.response_hours")}>
                  <Input id="bhours" placeholder="Senin-Sabtu, 09.00-20.00 WIB" {...register("business.response_hours")} />
                </FormField>
                <FormField id="baddr" label="Alamat / kota" error={err("business.address")}>
                  <Input id="baddr" {...register("business.address")} />
                </FormField>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="invoice">
            <Card>
              <CardHeader>
                <CardTitle>Invoice</CardTitle>
                <CardDescription>Rekening tujuan pembayaran yang tercetak di invoice.</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4 sm:grid-cols-2">
                <FormField id="bank" label="Bank" error={err("invoice.bank_name")}>
                  <Input id="bank" {...register("invoice.bank_name")} />
                </FormField>
                <FormField id="acc" label="Nomor rekening" error={err("invoice.bank_account")}>
                  <Input id="acc" {...register("invoice.bank_account")} />
                </FormField>
                <FormField id="holder" label="Atas nama" error={err("invoice.bank_holder")}>
                  <Input id="holder" {...register("invoice.bank_holder")} />
                </FormField>
                <FormField id="prefix" label="Prefiks nomor" hint="Huruf/angka, maks. 10. Mis. INV → INV-2026-0001" error={err("invoice.prefix")}>
                  <Input id="prefix" {...register("invoice.prefix")} />
                </FormField>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="notifications">
            <Card>
              <CardHeader>
                <CardTitle>Notifikasi</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-3">
                {NOTIFS.map((n) => (
                  <Controller
                    key={n.key}
                    control={control}
                    name={`notifications.${n.key}`}
                    render={({ field }) => (
                      <div className="flex items-center justify-between gap-4 rounded-lg border p-3">
                        <div>
                          <label htmlFor={n.key} className="text-sm font-medium">
                            {n.label}
                          </label>
                          <p className="text-xs text-muted-foreground">{n.hint}</p>
                        </div>
                        <Switch id={n.key} checked={!!field.value} onCheckedChange={field.onChange} />
                      </div>
                    )}
                  />
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="system">
            <Card>
              <CardHeader>
                <CardTitle>Koneksi API</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-3 text-sm">
                <p>
                  Mode: <strong>{USE_MOCK ? "Demo (mock, localStorage)" : "API"}</strong>
                </p>
                <p className="text-muted-foreground">VITE_API_URL: {API_URL || "(kosong)"}</p>
                {USE_MOCK && (
                  <Button
                    type="button"
                    variant="outline"
                    className="justify-self-start"
                    onClick={() => {
                      resetMock()
                      toast.success("Data demo dikembalikan ke awal.")
                      setTimeout(() => window.location.reload(), 600)
                    }}
                  >
                    Reset data demo
                  </Button>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
        <Button type="submit" className="mt-4" disabled={isSubmitting}>
          {isSubmitting ? "Menyimpan…" : "Simpan pengaturan"}
        </Button>
      </form>
    </>
  )
}
