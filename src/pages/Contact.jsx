import { useState } from "react"
import { useSearchParams } from "react-router"
import { Controller, useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"
import { CalendarCheck, Clock, Mail, CircleCheck } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { PageHero, Section, Seo, Text, filled } from "@/components/site/primitives"
import { WhatsAppIcon } from "@/components/brand"
import { BOOKING_AKTIF, SITE, kirimKeKantor, konsultasiLink, mailLink, waLink } from "@/config/site"
import { PLANS, SERVICE_OPTIONS, serviceLabel } from "@/data/services"
import { publicService } from "@/services"
import { useT } from "@/lib/bahasa"
import { teks } from "@/lib/teks"

const schema = z.object({
  name: z.string().trim().min(2, teks("Nama wajib diisi.")).max(100, teks("Nama maksimal 100 karakter.")),
  contact: z
    .string()
    .trim()
    .min(6, teks("Isi nomor WhatsApp atau email yang bisa dihubungi."))
    .max(150, teks("Maksimal 150 karakter."))
    .refine((v) => /^[\d\s+()-]{8,}$/.test(v) || z.email().safeParse(v).success, teks("Format nomor atau email belum benar.")),
  service: z.string().min(1, teks("Pilih salah satu. Kalau ragu, pilih yang paling bawah.")),
  package: z.string().optional(),
  message: z.string().trim().min(10, teks("Ceritakan sedikit kebutuhan Anda (minimal 10 karakter).")).max(5000, teks("Pesan maksimal 5000 karakter.")),
  company_website: z.string().max(0).optional(), // honeypot anti-spam, harus kosong
})

function buildMessage(v, t) {
  return [
    t("Halo Andrean, saya {name}.", { name: v.name }),
    `${t("Layanan")}: ${t(serviceLabel(v.service))}`,
    v.package ? `${t("Paket")}: ${t(PLANS.find((p) => p.id === v.package)?.title ?? v.package)}` : null,
    `${t("Kontak")}: ${v.contact}`,
    "",
    v.message,
  ]
    .filter((x) => x !== null)
    .join("\n")
}

function Field({ id, label, error, hint, children }) {
  const t = useT()
  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="text-sm text-destructive">
          {t(error)}
        </p>
      ) : (
        hint && <p className="text-sm text-muted-foreground">{hint}</p>
      )}
    </div>
  )
}

export default function Contact() {
  const t = useT()
  const [params] = useSearchParams()
  const [sent, setSent] = useState(null)
  // Tautan dari halaman layanan: /kontak?paket=Basic atau /kontak?layanan=game
  const plan = PLANS.find((p) => p.id === params.get("paket"))
  const initialService = plan?.service ?? SERVICE_OPTIONS.find((o) => o.value === params.get("layanan"))?.value ?? ""
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    setValue,
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      contact: "",
      service: initialService,
      package: plan?.id ?? "",
      message: "",
      company_website: "",
    },
  })

  // Paket hanya ada untuk website dan sistem; pilihan lain tidak menampilkan kolom paket
  const service = useWatch({ control, name: "service" })
  const plans = PLANS.filter((p) => p.service === service)

  // Simpan ke database (bila backend ada) lalu buka WhatsApp/email. Gagal simpan tidak menghalangi pengiriman.
  const submit = (channel) =>
    handleSubmit(async (values) => {
      const text = buildMessage(values, t)
      // Simpan di latar belakang; jangan ditunggu agar jendela WhatsApp tidak diblokir popup blocker
      publicService.submitInquiry({ ...values, channel }).catch((e) => console.warn("Inquiry tidak tersimpan:", e))
      kirimKeKantor({ ...values, channel }) // salinan ke tim CS AndDev (tidak ditunggu)
      if (channel === "wa") {
        // Tanpa fitur "noopener" karena dengan itu window.open selalu mengembalikan null
        const win = window.open(waLink(text), "_blank")
        if (win) win.opener = null
        else window.location.href = waLink(text)
      } else {
        window.location.href = mailLink(`${t(serviceLabel(values.service))} - ${values.name}`, text)
      }
      setSent(channel)
      toast.success(channel === "wa" ? t("WhatsApp dibuka dengan pesan Anda.") : t("Aplikasi email dibuka dengan pesan Anda."))
      reset()
    })

  const aria = (k) => ({ "aria-invalid": !!errors[k], "aria-describedby": errors[k] ? `${k}-error` : undefined })

  return (
    <>
      <Seo path="/kontak" />
      <PageHero crumbs={[{ label: t("Kontak") }]} title={t("Ceritakan kebutuhan Anda")}>
        {t("Setelah form diisi, WhatsApp terbuka dengan pesan yang sudah tertulis. Anda tinggal menekan kirim.")}
      </PageHero>

      <Section className="pt-4 md:pt-6">
        <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr]">
          <div>
                {sent && (
                  <div role="status" className="mb-6 flex gap-3 rounded-lg border border-whatsapp p-4">
                    <CircleCheck aria-hidden className="mt-0.5 size-5 shrink-0 text-green-700 dark:text-green-400" />
                    <span>
                      {t("Pesan Anda sudah disiapkan di {tempat}.", { tempat: sent === "wa" ? "WhatsApp" : "email" })} <strong>{t("Pastikan Anda menekan kirim di sana.")}</strong>
                    </span>
                  </div>
                )}
                <form noValidate onSubmit={submit("wa")} className="grid gap-5">
                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field id="name" label={t("Nama")} error={errors.name?.message}>
                      <Input id="name" autoComplete="name" {...register("name")} {...aria("name")} />
                    </Field>
                    <Field id="contact" label={t("WhatsApp atau email")} error={errors.contact?.message}>
                      <Input id="contact" autoComplete="off" placeholder={t("08xx atau nama@email.com")} {...register("contact")} {...aria("contact")} />
                    </Field>
                  </div>
                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field id="service" label={t("Layanan")} error={errors.service?.message}>
                      <Controller
                        control={control}
                        name="service"
                        render={({ field }) => (
                          <Select
                            value={field.value}
                            onValueChange={(v) => {
                              field.onChange(v)
                              setValue("package", "")
                            }}
                          >
                            <SelectTrigger id="service" className="w-full" ref={field.ref} {...aria("service")}>
                              <SelectValue placeholder={t("Pilih layanan")} />
                            </SelectTrigger>
                            <SelectContent>
                              {SERVICE_OPTIONS.map((o) => (
                                <SelectItem key={o.value} value={o.value}>
                                  {t(o.label)}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        )}
                      />
                    </Field>
                    {plans.length > 0 && (
                    <Field id="package" label={t("Paket")}>
                      <Controller
                        control={control}
                        name="package"
                        render={({ field }) => (
                          <Select value={field.value || "none"} onValueChange={(v) => field.onChange(v === "none" ? "" : v)}>
                            <SelectTrigger id="package" className="w-full">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="none">{t("Belum memilih")}</SelectItem>
                              {plans.map((p) => (
                                <SelectItem key={p.id} value={p.id}>
                                  {t(p.title)}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        )}
                      />
                    </Field>
                    )}
                  </div>
                  <Field
                    id="message"
                    label={t("Apa yang ingin dibuat?")}
                    error={errors.message?.message}
                    hint={t("Sebutkan juga jenis usahanya dan kapan ingin selesai, kalau sudah tahu.")}
                  >
                    <Textarea
                      id="message"
                      rows={6}
                      className="min-h-36"
                      placeholder={t("Contoh: absensi karyawan masih manual di kertas, ingin dicatat lewat HP.")}
                      {...register("message")}
                      {...aria("message")}
                    />
                  </Field>
                  {/* Honeypot: disembunyikan dari manusia, bot biasanya mengisinya */}
                  <div aria-hidden className="absolute -left-[9999px]">
                    <label htmlFor="company_website">Jangan diisi</label>
                    <input id="company_website" tabIndex={-1} autoComplete="off" {...register("company_website")} />
                  </div>
                  <div className="flex flex-wrap gap-3">
                    <Button type="submit" size="lg" disabled={isSubmitting} className="bg-whatsapp text-white hover:bg-[#166534]">
                      <WhatsAppIcon /> {t("Kirim via WhatsApp")}
                    </Button>
                    <Button type="button" size="lg" variant="outline" disabled={isSubmitting} onClick={submit("email")}>
                      <Mail /> {t("Kirim via email")}
                    </Button>
                  </div>
                </form>
          </div>

          <aside className="space-y-5 lg:border-l lg:pl-10">
            {[
              { icon: <CalendarCheck className="size-5" />, title: t("Konsultasi gratis 45 menit"), text: BOOKING_AKTIF ? t("Pilih jadwal sendiri, undangan Google Meet langsung terkirim.") : t("Atur jadwal lewat WhatsApp"), href: konsultasiLink(t("Halo Andrean, saya mau jadwalkan konsultasi gratis. Kebutuhan saya: ")) },
              { icon: <WhatsAppIcon className="size-5" />, title: "WhatsApp", text: t("Kirim pesan langsung"), href: waLink(t("Halo Andrean, saya mau tanya soal AndDev.")) },
              { icon: <Mail className="size-5" />, title: "Email", text: SITE.email, href: `mailto:${SITE.email}` },
              { icon: <Clock className="size-5" />, title: t("Jam respon"), text: SITE.responseHours },
            ]
              .filter((it) => filled(it.text))
              .map((it) => (
                <div key={it.title} className="flex gap-4">
                  <div aria-hidden className="mt-0.5 shrink-0 text-muted-foreground">
                    {it.icon}
                  </div>
                  <div>
                    <strong className="block">{it.title}</strong>
                    {it.href ? (
                      <a
                        className="inline-flex min-h-11 items-center underline decoration-brand decoration-2 underline-offset-4 hover:text-brand"
                        href={it.href}
                        target={it.href.startsWith("http") ? "_blank" : undefined}
                        rel="noopener noreferrer"
                      >
                        {it.text}
                      </a>
                    ) : (
                      <Text className="text-muted-foreground">{it.text}</Text>
                    )}
                  </div>
                </div>
              ))}
            <p className="text-sm text-muted-foreground">{t("Data yang Anda isi hanya dipakai untuk membalas pesan ini dan tidak dibagikan ke pihak lain.")}</p>
          </aside>
        </div>
      </Section>
    </>
  )
}
