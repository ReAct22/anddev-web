import { useState } from "react"
import { useSearchParams } from "react-router"
import { Controller, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"
import { CalendarCheck, Clock, Mail, CircleCheck } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { PageHero, Reveal, Section, Seo, Text, filled } from "@/components/site/primitives"
import { WhatsAppIcon } from "@/components/brand"
import { SITE, kirimKeKantor, konsultasiLink, mailLink, waLink } from "@/config/site"
import { SERVICE_OPTIONS, serviceLabel } from "@/data/services"
import { PACKAGES } from "@/lib/constants"
import { publicService } from "@/services"

const schema = z.object({
  name: z.string().trim().min(2, "Nama wajib diisi.").max(100, "Nama maksimal 100 karakter."),
  contact: z
    .string()
    .trim()
    .min(6, "Isi nomor WhatsApp atau email yang bisa dihubungi.")
    .max(150, "Maksimal 150 karakter.")
    .refine((v) => /^[\d\s+()-]{8,}$/.test(v) || z.email().safeParse(v).success, "Format nomor atau email belum benar."),
  service: z.string().min(1),
  package: z.string().optional(),
  message: z.string().trim().min(10, "Ceritakan sedikit kebutuhan Anda (minimal 10 karakter).").max(5000, "Pesan maksimal 5000 karakter."),
  company_website: z.string().max(0).optional(), // honeypot anti-spam, harus kosong
})

function buildMessage(v) {
  return [
    `Halo Andrean (AndDev Studio), saya ${v.name}.`,
    `Layanan: ${serviceLabel(v.service)}`,
    v.package ? `Paket: ${v.package}` : null,
    `Kontak: ${v.contact}`,
    "",
    v.message,
  ]
    .filter((x) => x !== null)
    .join("\n")
}

function Field({ id, label, error, hint, children }) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="text-sm text-destructive">
          {error}
        </p>
      ) : (
        hint && <p className="text-sm text-muted-foreground">{hint}</p>
      )}
    </div>
  )
}

export default function Contact() {
  const [params] = useSearchParams()
  const [sent, setSent] = useState(null)
  const initialPackage = PACKAGES.includes(params.get("paket")) ? params.get("paket") : ""
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      contact: "",
      service: initialPackage === "Custom" ? "sistem-informasi" : "website",
      package: initialPackage,
      message: "",
      company_website: "",
    },
  })

  // Simpan ke database (bila backend ada) lalu buka WhatsApp/email. Gagal simpan tidak menghalangi pengiriman.
  const submit = (channel) =>
    handleSubmit(async (values) => {
      const text = buildMessage(values)
      // Simpan di latar belakang; jangan ditunggu agar jendela WhatsApp tidak diblokir popup blocker
      publicService.submitInquiry({ ...values, channel }).catch((e) => console.warn("Inquiry tidak tersimpan:", e))
      kirimKeKantor({ ...values, channel }) // salinan ke tim CS AndDev (tidak ditunggu)
      if (channel === "wa") {
        // Tanpa fitur "noopener" karena dengan itu window.open selalu mengembalikan null
        const win = window.open(waLink(text), "_blank")
        if (win) win.opener = null
        else window.location.href = waLink(text)
      } else {
        window.location.href = mailLink(`Diskusi Game Dev - ${values.name}`, text)
      }
      setSent(channel)
      toast.success(channel === "wa" ? "WhatsApp dibuka dengan pesan Anda." : "Aplikasi email dibuka dengan pesan Anda.")
      reset()
    })

  const aria = (k) => ({ "aria-invalid": !!errors[k], "aria-describedby": errors[k] ? `${k}-error` : undefined })

  return (
    <>
      <Seo path="/kontak" />
      <PageHero crumbs={[{ label: "Kontak" }]} title="Ceritakan ide game atau kebutuhan Anda.">
        Isi form singkat ini. Setelah dikirim, pesan Anda terbuka di WhatsApp dengan isi yang sudah tertulis rapi, tinggal tekan kirim.
      </PageHero>

      <Section className="pt-4 md:pt-6">
        <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr]">
          <Reveal>
            <Card>
              <CardContent>
                {sent && (
                  <div role="status" className="mb-6 flex gap-3 rounded-lg border border-green-500/30 bg-green-500/10 p-4 text-sm">
                    <CircleCheck className="size-5 shrink-0 text-green-600" />
                    <span>
                      Terima kasih! Pesan Anda sudah disiapkan di {sent === "wa" ? "WhatsApp" : "email"}. Pastikan Anda menekan <strong>kirim</strong> di sana.
                    </span>
                  </div>
                )}
                <form noValidate onSubmit={submit("wa")} className="grid gap-5">
                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field id="name" label="Nama" error={errors.name?.message}>
                      <Input id="name" autoComplete="name" {...register("name")} {...aria("name")} />
                    </Field>
                    <Field id="contact" label="WhatsApp atau email" error={errors.contact?.message}>
                      <Input id="contact" autoComplete="off" placeholder="08xx atau nama@email.com" {...register("contact")} {...aria("contact")} />
                    </Field>
                  </div>
                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field id="service" label="Layanan">
                      <Controller
                        control={control}
                        name="service"
                        render={({ field }) => (
                          <Select value={field.value} onValueChange={field.onChange}>
                            <SelectTrigger id="service" className="w-full">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {SERVICE_OPTIONS.map((o) => (
                                <SelectItem key={o.value} value={o.value}>
                                  {o.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        )}
                      />
                    </Field>
                    <Field id="package" label="Paket">
                      <Controller
                        control={control}
                        name="package"
                        render={({ field }) => (
                          <Select value={field.value || "none"} onValueChange={(v) => field.onChange(v === "none" ? "" : v)}>
                            <SelectTrigger id="package" className="w-full">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="none">Belum memilih</SelectItem>
                              {PACKAGES.map((p) => (
                                <SelectItem key={p} value={p}>
                                  {p}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        )}
                      />
                    </Field>
                  </div>
                  <Field
                    id="message"
                    label="Ceritakan konsep game atau kebutuhan Anda"
                    error={errors.message?.message}
                    hint="Bisa berupa genre, target platform (PC/Mobile/Web), atau link referensi."
                  >
                    <Textarea
                      id="message"
                      rows={6}
                      placeholder="Contoh: Kami ingin membuat mini-game WebGL untuk campaign brand, atau mencari partner co-dev Unity."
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
                    <Button type="submit" size="lg" disabled={isSubmitting} className="bg-whatsapp text-white hover:bg-whatsapp/90">
                      <WhatsAppIcon /> Kirim via WhatsApp
                    </Button>
                    <Button type="button" size="lg" variant="outline" disabled={isSubmitting} onClick={submit("email")}>
                      <Mail /> Kirim via email
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </Reveal>

          <Reveal delay={0.1} as="aside" className="space-y-5">
            {[
              { icon: <CalendarCheck className="size-5" />, title: "Konsultasi gratis 45 menit", text: "Pilih jadwal sendiri, undangan Google Meet langsung terkirim.", href: konsultasiLink() },
              { icon: <WhatsAppIcon className="size-5" />, title: "WhatsApp", text: "Jalur tercepat untuk diskusi awal.", href: waLink() },
              { icon: <Mail className="size-5" />, title: "Email", text: SITE.email, href: `mailto:${SITE.email}` },
              { icon: <Clock className="size-5" />, title: "Jam respon", text: SITE.responseHours },
            ]
              .filter((it) => filled(it.text))
              .map((it) => (
                <div key={it.title} className="flex gap-4">
                  <div className="grid size-11 shrink-0 place-items-center rounded-lg bg-brand/10 text-brand">{it.icon}</div>
                  <div className="text-sm">
                    <strong className="block">{it.title}</strong>
                    {it.href ? (
                      <a
                        className="text-muted-foreground hover:text-foreground"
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
            <p className="text-sm text-muted-foreground">Data yang Anda isi hanya dipakai untuk membalas pesan ini dan tidak dibagikan ke pihak lain.</p>
          </Reveal>
        </div>
      </Section>
    </>
  )
}
