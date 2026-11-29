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
import { USE_MOCK, API_URL } from "@/lib/api"
import { resetMock } from "@/mocks/db"

const NOTIFS = [
  { key: "email_on_inquiry", label: "Email saat ada inquiry baru", hint: "Dikirim ke email bisnis." },
  { key: "wa_on_inquiry", label: "WhatsApp saat ada inquiry baru", hint: "Butuh WhatsApp Business API di backend." },
  { key: "weekly_report", label: "Ringkasan mingguan", hint: "Setiap Senin pagi." },
]

export default function Settings() {
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { isSubmitting, isLoading },
  } = useForm({ defaultValues: async () => (await settingService.get()).data })

  async function onSubmit(values) {
    try {
      await settingService.update(values)
      toast.success("Pengaturan disimpan.")
    } catch (err) {
      if (!applyServerErrors(err, setError)) toast.error(err.message)
    }
  }

  if (isLoading) return <Skeleton className="h-96 max-w-3xl rounded-xl" />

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
                <FormField id="pname" label="Nama">
                  <Input id="pname" {...register("profile.name")} />
                </FormField>
                <FormField id="pemail" label="Email login">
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
                <FormField id="bwa" label="WhatsApp" hint="Format 628xxxxxxxxxx">
                  <Input id="bwa" {...register("business.whatsapp")} />
                </FormField>
                <FormField id="bemail" label="Email bisnis">
                  <Input id="bemail" type="email" {...register("business.email")} />
                </FormField>
                <FormField id="bhours" label="Jam respon">
                  <Input id="bhours" placeholder="Senin-Sabtu, 09.00-20.00 WIB" {...register("business.response_hours")} />
                </FormField>
                <FormField id="baddr" label="Alamat / kota">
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
                <FormField id="bank" label="Bank">
                  <Input id="bank" {...register("invoice.bank_name")} />
                </FormField>
                <FormField id="acc" label="Nomor rekening">
                  <Input id="acc" {...register("invoice.bank_account")} />
                </FormField>
                <FormField id="holder" label="Atas nama">
                  <Input id="holder" {...register("invoice.bank_holder")} />
                </FormField>
                <FormField id="prefix" label="Prefiks nomor" hint="Mis. INV → INV-2026-0001">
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
