import { useState } from "react"
import { useSearchParams } from "react-router"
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
import { API_URL } from "@/lib/api"
import { TranslateSettings, WhatsAppSettings } from "./Integrations"

const NOTIFS = [
  { key: "email_on_inquiry", label: "Email saat ada inquiry baru", hint: "Dikirim ke email bisnis." },
  { key: "wa_on_inquiry", label: "WhatsApp saat ada inquiry baru", hint: "Dikirim ke nomor penerima di tab WhatsApp API." },
  { key: "weekly_report", label: "Ringkasan mingguan", hint: "Setiap Senin pagi." },
]

export default function Settings() {
  const { refresh } = useAuth()
  const [params, setParams] = useSearchParams()
  const tab = params.get("tab") || "profile"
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
      refresh() // nama/email admin di sidebar ikut berubah
      toast.success("Pengaturan disimpan.")
    } catch (e) {
      if (!applyServerErrors(e, setError)) toast.error(e.message)
    }
  }

  if (isLoading) return <Skeleton className="h-96 max-w-3xl rounded-xl" />
  if (loadError) return <p className="text-destructive">{loadError.message}</p>

  return (
    <>
      <PageHeader title="Pengaturan" description="Profil, kontak bisnis, invoice, notifikasi, WhatsApp API, dan terjemahan." />
      <Tabs value={tab} onValueChange={(v) => setParams({ tab: v }, { replace: true })} className="max-w-3xl">
          <TabsList className="mb-4 h-auto! flex-wrap justify-start">
            <TabsTrigger value="profile">Profil</TabsTrigger>
            <TabsTrigger value="business">Bisnis</TabsTrigger>
            <TabsTrigger value="invoice">Invoice</TabsTrigger>
            <TabsTrigger value="notifications">Notifikasi</TabsTrigger>
            <TabsTrigger value="whatsapp">WhatsApp API</TabsTrigger>
            <TabsTrigger value="translate">Terjemahan</TabsTrigger>
            <TabsTrigger value="system">Sistem</TabsTrigger>
          </TabsList>

          <TabsContent value="whatsapp">
            <WhatsAppSettings />
          </TabsContent>
          <TabsContent value="translate">
            <TranslateSettings />
          </TabsContent>

          <form onSubmit={handleSubmit(onSubmit)}>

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
                <p className="text-muted-foreground">
                  Server API: <code className="break-all">{API_URL}</code>
                </p>
              </CardContent>
            </Card>
          </TabsContent>
        {!["whatsapp", "translate", "system"].includes(tab) && (
          <Button type="submit" className="mt-4" disabled={isSubmitting}>
            {isSubmitting ? "Menyimpan…" : "Simpan pengaturan"}
          </Button>
        )}
        </form>
      </Tabs>
    </>
  )
}
