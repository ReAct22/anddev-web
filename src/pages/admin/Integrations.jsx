// Isi tab "WhatsApp API" dan "Terjemahan" di Pengaturan. Formnya terpisah dari form Pengaturan
// karena token rahasia disimpan lewat endpoint sendiri dan tidak pernah dibaca balik.
import { useState } from "react"
import { Controller, useForm } from "react-hook-form"
import { Link } from "react-router"
import { Copy, Dices } from "lucide-react"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { Switch } from "@/components/ui/switch"
import { ConfirmDelete, FormField, applyServerErrors, attempt } from "@/components/admin/kit"
import { useFetch } from "@/hooks/use-fetch"
import { integrationService } from "@/services"

function useIntegrasi() {
  const { data, error, reload, setData } = useFetch(() => integrationService.get(), [])
  const tunggu = error ? (
    <div className="space-y-3 text-sm">
      <p className="text-destructive">{error.message}</p>
      <Button variant="outline" onClick={reload}>
        Coba lagi
      </Button>
    </div>
  ) : (
    <Skeleton className="h-96 rounded-xl" />
  )
  return { data, setData, tunggu }
}

const sudahDiisi = (terisi, akhir) => (terisi ? `Sudah tersimpan${akhir ? `, berakhiran …${akhir}` : ""}. Kosongkan bila tidak ingin mengganti.` : null)

function Rahasia({ id, register, terisi }) {
  return <Input id={id} type="password" autoComplete="new-password" spellCheck={false} placeholder={terisi ? "••••••••••••" : ""} {...register} />
}

const salin = (teks) =>
  navigator.clipboard.writeText(teks).then(
    () => toast.success("Disalin."),
    () => toast.error("Browser menolak menyalin. Salin secara manual."),
  )

export function WhatsAppSettings() {
  const { data, setData, tunggu } = useIntegrasi()
  if (!data) return tunggu
  return <FormWhatsApp awal={data.whatsapp} onUbah={setData} />
}

function FormWhatsApp({ awal, onUbah }) {
  const [cek, setCek] = useState(false)
  const nilai = (w) => ({ ...w, token: "", app_secret: "" })
  const {
    register,
    handleSubmit,
    reset,
    setError,
    setValue,
    getValues,
    formState: { errors, isSubmitting, isDirty },
  } = useForm({ defaultValues: nilai(awal) })

  function pakai(res) {
    onUbah(res.data)
    reset(nilai(res.data.whatsapp))
  }

  async function simpan(values) {
    try {
      pakai(await integrationService.saveWhatsApp(values))
      toast.success("Pengaturan WhatsApp disimpan.")
    } catch (e) {
      if (!applyServerErrors(e, setError)) toast.error(e.message)
    }
  }

  async function cekKoneksi() {
    setCek(true)
    const res = await attempt(() => integrationService.testWhatsApp())
    if (res) toast.success(`Tersambung ke ${[res.data.name, res.data.phone].filter(Boolean).join(", ")}.`)
    setCek(false)
  }

  async function putuskan() {
    pakai(await integrationService.disconnectWhatsApp())
    toast.success("Data WhatsApp di Pengaturan dihapus.")
  }

  const field = (k) => ({ id: `wa-${k}`, error: errors[k]?.message })
  return (
    <form onSubmit={handleSubmit(simpan)} noValidate>
      <Card>
        <CardHeader>
          <CardTitle>WhatsApp API (Meta)</CardTitle>
          <CardDescription>Dipakai untuk membalas chat dari CRM dan mengirim notifikasi pesan masuk. Token disimpan terenkripsi di server.</CardDescription>
          <div className="flex flex-wrap gap-2 pt-1">
            <Badge variant={awal.chat_ready ? "default" : "outline"}>{awal.chat_ready ? "Data chat CRM lengkap" : "Data chat CRM belum lengkap"}</Badge>
            <Badge variant={awal.notify_ready ? "default" : "outline"}>{awal.notify_ready ? "Data notifikasi lengkap" : "Data notifikasi belum lengkap"}</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-8">
          <fieldset className="grid items-start gap-4 sm:grid-cols-2">
            <legend className="mb-3 font-medium">1. Kunci akses</legend>
            <FormField {...field("token")} label="Access token" className="sm:col-span-2" hint={sudahDiisi(awal.token_set, awal.token_hint) ?? "Pakai token permanen milik System User. Token sementara dari halaman API Setup cepat kedaluwarsa."}>
              <Rahasia id="wa-token" register={register("token")} terisi={awal.token_set} />
            </FormField>
            <FormField {...field("phone_number_id")} label="Phone number ID" hint="ID angka dari WhatsApp › API Setup, bukan nomor teleponnya.">
              <Input id="wa-phone_number_id" inputMode="numeric" {...register("phone_number_id")} />
            </FormField>
            <FormField {...field("business_account_id")} label="WhatsApp Business Account ID" hint="Dibutuhkan untuk mengambil daftar template.">
              <Input id="wa-business_account_id" inputMode="numeric" {...register("business_account_id")} />
            </FormField>
          </fieldset>

          <fieldset className="grid items-start gap-4 sm:grid-cols-2">
            <legend className="mb-3 font-medium">2. Menerima pesan di CRM</legend>
            <FormField {...field("app_secret")} label="App secret" hint={sudahDiisi(awal.app_secret_set, awal.app_secret_hint) ?? "Dari App settings › Basic."}>
              <Rahasia id="wa-app_secret" register={register("app_secret")} terisi={awal.app_secret_set} />
            </FormField>
            <FormField {...field("verify_token")} label="Verify token" hint="Teks acak buatan sendiri. Isi teks yang sama di Meta.">
              <div className="flex gap-2">
                <Input id="wa-verify_token" autoComplete="off" spellCheck={false} {...register("verify_token")} />
                <Button type="button" variant="outline" size="icon" aria-label="Buat verify token acak" onClick={() => setValue("verify_token", crypto.randomUUID(), { shouldDirty: true })}>
                  <Dices />
                </Button>
                <Button type="button" variant="outline" size="icon" aria-label="Salin verify token" onClick={() => salin(getValues("verify_token"))}>
                  <Copy />
                </Button>
              </div>
            </FormField>
            <FormField id="wa-webhook" label="Callback URL" className="sm:col-span-2" hint="Simpan dulu halaman ini, lalu daftarkan URL dan verify token di Meta › WhatsApp › Configuration dan aktifkan langganan messages.">
              <div className="flex gap-2">
                <Input id="wa-webhook" readOnly value={awal.webhook_url} />
                <Button type="button" variant="outline" size="icon" aria-label="Salin callback URL" onClick={() => salin(awal.webhook_url)}>
                  <Copy />
                </Button>
              </div>
            </FormField>
          </fieldset>

          <fieldset className="grid items-start gap-4 sm:grid-cols-2">
            <legend className="mb-3 font-medium">3. Notifikasi pesan masuk</legend>
            <FormField {...field("admin_number")} label="Nomor penerima" hint="Format 628xxxxxxxxxx. Nyalakan juga di tab Notifikasi.">
              <Input id="wa-admin_number" inputMode="numeric" {...register("admin_number")} />
            </FormField>
            <FormField {...field("template")} label="Nama template" hint="Sudah disetujui Meta, dengan 3 variabel: nama, layanan, kontak.">
              <Input id="wa-template" {...register("template")} />
            </FormField>
            <FormField {...field("language")} label="Kode bahasa template" hint="Contoh: id">
              <Input id="wa-language" {...register("language")} />
            </FormField>
            <FormField {...field("api_version")} label="Versi Graph API" hint="Naikkan bila Meta menghentikan versi ini.">
              <Input id="wa-api_version" {...register("api_version")} />
            </FormField>
          </fieldset>
        </CardContent>
      </Card>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Menyimpan…" : "Simpan WhatsApp"}
        </Button>
        <Button type="button" variant="outline" disabled={cek || isDirty || isSubmitting} onClick={cekKoneksi}>
          {cek ? "Mengecek…" : "Cek koneksi"}
        </Button>
        <ConfirmDelete title="Hapus data WhatsApp?" description="Token dan ID yang disimpan di sini dihapus. Bila server punya nilai di .env, nilai itu dipakai lagi." onConfirm={putuskan}>
          <Button type="button" variant="ghost" className="text-destructive">
            Hapus data
          </Button>
        </ConfirmDelete>
        {isDirty && <p className="text-xs text-muted-foreground">Simpan dulu sebelum mengecek koneksi.</p>}
      </div>
    </form>
  )
}

export function TranslateSettings() {
  const { data, setData, tunggu } = useIntegrasi()
  if (!data) return tunggu
  return <FormTerjemahan awal={data.translate} onUbah={setData} />
}

function FormTerjemahan({ awal, onUbah }) {
  const [cek, setCek] = useState(false)
  const nilai = (v) => ({ google_api_key: "", enabled: v.enabled })
  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting, isDirty },
  } = useForm({ defaultValues: nilai(awal) })

  async function simpan(values) {
    try {
      const { data } = await integrationService.saveTranslate(values)
      onUbah(data)
      reset(nilai(data.translate))
      toast.success("Pengaturan terjemahan disimpan.")
    } catch (e) {
      if (!applyServerErrors(e, setError)) toast.error(e.message)
    }
  }

  async function cekKunci() {
    setCek(true)
    const res = await attempt(() => integrationService.testTranslate())
    if (res) toast.success(`Berhasil: "${res.data.source}" menjadi "${res.data.text}".`)
    setCek(false)
  }

  return (
    <form onSubmit={handleSubmit(simpan)} noValidate>
      <Card>
        <CardHeader>
          <CardTitle>Terjemahan situs</CardTitle>
          <CardDescription>
            Versi Inggris situs utama. Hasilnya dibuat dan dikoreksi di{" "}
            <Link to="/admin/translations" className="underline underline-offset-4">
              halaman Terjemahan
            </Link>
            .
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          <FormField
            id="tr-key"
            label="API key Google Cloud Translation"
            error={errors.google_api_key?.message}
            hint={sudahDiisi(awal.google_api_key_set, awal.google_api_key_hint) ?? "Dari Google Cloud Console, dengan Cloud Translation API aktif. Batasi kuncinya hanya untuk API itu."}
          >
            <Rahasia id="tr-key" register={register("google_api_key")} terisi={awal.google_api_key_set} />
          </FormField>
          <Controller
            control={control}
            name="enabled"
            render={({ field }) => (
              <div className="flex items-center justify-between gap-4 rounded-lg border p-3">
                <div>
                  <label htmlFor="tr-enabled" className="text-sm font-medium">
                    Tampilkan pilihan ID / EN ke pengunjung
                  </label>
                  <p className="text-xs text-muted-foreground">Nyalakan setelah terjemahannya diperiksa. Teks yang belum diterjemahkan tetap berbahasa Indonesia.</p>
                </div>
                <Switch id="tr-enabled" checked={field.value} onCheckedChange={field.onChange} />
              </div>
            )}
          />
        </CardContent>
      </Card>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Menyimpan…" : "Simpan terjemahan"}
        </Button>
        <Button type="button" variant="outline" disabled={cek || isDirty || isSubmitting || !awal.google_api_key_set} onClick={cekKunci}>
          {cek ? "Mengecek…" : "Cek API key"}
        </Button>
      </div>
    </form>
  )
}
