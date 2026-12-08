import { useState } from "react"
import { Controller, useFieldArray, useForm, useWatch } from "react-hook-form"
import { ExternalLink, Plus, RotateCcw, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Skeleton } from "@/components/ui/skeleton"
import { FormField, PageHeader, applyServerErrors } from "@/components/admin/kit"
import { ImageField } from "@/components/admin/image-field"
import { ABOUT } from "@/data/content"
import { STACK } from "@/data/services"
import { studioService } from "@/services"

const toList = (v) => [...new Set(String(v ?? "").split(",").map((x) => x.trim()).filter(Boolean))]

function toFormValues(data = {}) {
  return {
    title: data.title || "AndDev Game Studio.",
    intro: data.intro || "",
    photo: data.photo || "",
    stackText: Array.isArray(data.stack) ? data.stack.join(", ") : "",
    story: Array.isArray(data.story) ? data.story.map((text) => ({ text })) : [],
    values: Array.isArray(data.values) ? data.values.map((v) => ({ title: v.title || "", text: v.text || "" })) : [],
    experience: Array.isArray(data.experience)
      ? data.experience.map((e) => ({ period: e.period || "", title: e.title || "", text: e.text || "" }))
      : [],
  }
}

export default function Studio() {
  const [loadError, setLoadError] = useState(null)
  const [uploading, setUploading] = useState(false)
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
        const res = await studioService.get()
        return toFormValues(res?.data)
      } catch (e) {
        setLoadError(e)
        return toFormValues()
      }
    },
  })

  const storyArray = useFieldArray({ control, name: "story" })
  const valuesArray = useFieldArray({ control, name: "values" })
  const expArray = useFieldArray({ control, name: "experience" })
  const stackText = useWatch({ control, name: "stackText" })
  const stackPreview = toList(stackText)

  function fillTemplate() {
    reset(
      toFormValues({
        title: "AndDev Game Studio.",
        intro: ABOUT.intro,
        photo: ABOUT.photo,
        stack: STACK,
        story: ABOUT.story,
        values: ABOUT.values,
        experience: ABOUT.experience,
      }),
    )
    toast.info("Template bawaan dimuat ke form. Klik Simpan untuk menerbitkan.")
  }

  async function onSubmit(form) {
    try {
      const payload = {
        title: form.title.trim(),
        intro: form.intro ?? "",
        photo: form.photo ?? "",
        stack: toList(form.stackText),
        story: (form.story || []).map((s) => s.text.trim()).filter(Boolean),
        values: (form.values || []).map((v) => ({ title: v.title.trim(), text: v.text.trim() })),
        experience: (form.experience || []).map((e) => ({
          period: e.period.trim(),
          title: e.title.trim(),
          text: e.text.trim(),
        })),
      }
      const res = await studioService.update(payload)
      if (res?.data) reset(toFormValues(res.data))
      toast.success("Pengaturan studio disimpan.")
    } catch (e) {
      if (!applyServerErrors(e, setError)) toast.error(e.message)
    }
  }

  if (isLoading) return <Skeleton className="h-96 max-w-4xl rounded-xl" />
  if (loadError) return <p className="text-destructive">{loadError.message}</p>

  return (
    <>
      <PageHeader
        title="Studio"
        description="Atur konten halaman publik Studio (/tentang): profil, foto, teknologi, prinsip, dan perjalanan."
        actions={
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" onClick={fillTemplate}>
              <RotateCcw /> Muat template bawaan
            </Button>
            <Button asChild variant="outline">
              <a href="/tentang" target="_blank" rel="noopener">
                <ExternalLink /> Lihat halaman
              </a>
            </Button>
          </div>
        }
      />

      <form onSubmit={handleSubmit(onSubmit)} className="max-w-4xl space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Identitas & Foto Studio</CardTitle>
            <CardDescription>Tampil di bagian atas halaman /tentang.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            <FormField id="studio-title" label="Judul halaman" error={errors.title?.message} required>
              <Input id="studio-title" placeholder="AndDev Game Studio." {...register("title")} />
            </FormField>

            <FormField id="studio-intro" label="Intro singkat" error={errors.intro?.message}>
              <Textarea id="studio-intro" rows={3} placeholder="Deskripsi singkat studio dan fokus layanan..." {...register("intro")} />
            </FormField>

            <FormField id="studio-photo" label="Foto studio / founder" error={errors.photo?.message} hint="Rasio 4:5 atau 16:9, maksimal 5 MB.">
              <Controller
                control={control}
                name="photo"
                render={({ field }) => (
                  <ImageField
                    id="studio-photo"
                    folder="studio"
                    value={field.value}
                    onChange={field.onChange}
                    invalid={Boolean(errors.photo)}
                    onBusyChange={setUploading}
                  />
                )}
              />
            </FormField>

            <FormField id="studio-stack" label="Teknologi & Platform" hint="Pisahkan dengan koma, mis. Unity, Godot, Unreal Engine" error={errors.stack?.message}>
              <Input id="studio-stack" placeholder="Unity, Godot, Unreal Engine, WebGL" {...register("stackText")} />
              {stackPreview.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-2">
                  {stackPreview.map((item) => (
                    <Badge key={item} variant="secondary">
                      {item}
                    </Badge>
                  ))}
                </div>
              )}
            </FormField>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-4">
            <div>
              <CardTitle>Cerita Studio</CardTitle>
              <CardDescription>Paragraf tambahan di bawah intro.</CardDescription>
            </div>
            <Button type="button" size="sm" variant="outline" onClick={() => storyArray.append({ text: "" })}>
              <Plus /> Tambah paragraf
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {storyArray.fields.length === 0 && <p className="text-sm text-muted-foreground">Belum ada paragraf cerita.</p>}
            {storyArray.fields.map((field, index) => (
              <div key={field.id} className="flex items-start gap-2">
                <Textarea rows={2} placeholder={`Paragraf ${index + 1}`} {...register(`story.${index}.text`)} />
                <Button type="button" size="icon" variant="ghost" className="text-destructive shrink-0" onClick={() => storyArray.remove(index)} aria-label="Hapus paragraf">
                  <Trash2 />
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-4">
            <div>
              <CardTitle>Prinsip Studio</CardTitle>
              <CardDescription>Nilai kerja yang tampil di kartu 3 kolom.</CardDescription>
            </div>
            <Button type="button" size="sm" variant="outline" onClick={() => valuesArray.append({ title: "", text: "" })}>
              <Plus /> Tambah prinsip
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            {valuesArray.fields.length === 0 && <p className="text-sm text-muted-foreground">Belum ada prinsip studio.</p>}
            {valuesArray.fields.map((field, index) => (
              <div key={field.id} className="grid gap-3 rounded-lg border p-4 sm:grid-cols-[1fr_2fr_auto]">
                <FormField id={`val-title-${index}`} label="Judul" error={errors.values?.[index]?.title?.message}>
                  <Input id={`val-title-${index}`} placeholder="Game feel nomor satu" {...register(`values.${index}.title`)} />
                </FormField>
                <FormField id={`val-text-${index}`} label="Penjelasan" error={errors.values?.[index]?.text?.message}>
                  <Input id={`val-text-${index}`} placeholder="Kontrol responsif..." {...register(`values.${index}.text`)} />
                </FormField>
                <Button type="button" size="icon" variant="ghost" className="self-end text-destructive" onClick={() => valuesArray.remove(index)} aria-label="Hapus prinsip">
                  <Trash2 />
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-4">
            <div>
              <CardTitle>Jejak Langkah / Pengalaman</CardTitle>
              <CardDescription>Timeline perjalanan studio dari masa ke masa.</CardDescription>
            </div>
            <Button type="button" size="sm" variant="outline" onClick={() => expArray.append({ period: "", title: "", text: "" })}>
              <Plus /> Tambah pengalaman
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            {expArray.fields.length === 0 && <p className="text-sm text-muted-foreground">Belum ada jejak langkah.</p>}
            {expArray.fields.map((field, index) => (
              <div key={field.id} className="grid gap-3 rounded-lg border p-4">
                <div className="grid gap-3 sm:grid-cols-[1fr_2fr_auto]">
                  <FormField id={`exp-period-${index}`} label="Periode" error={errors.experience?.[index]?.period?.message}>
                    <Input id={`exp-period-${index}`} placeholder="2024 - sekarang" {...register(`experience.${index}.period`)} />
                  </FormField>
                  <FormField id={`exp-title-${index}`} label="Judul / Peran" error={errors.experience?.[index]?.title?.message}>
                    <Input id={`exp-title-${index}`} placeholder="Founder · AndDev Studio" {...register(`experience.${index}.title`)} />
                  </FormField>
                  <Button type="button" size="icon" variant="ghost" className="self-end text-destructive" onClick={() => expArray.remove(index)} aria-label="Hapus pengalaman">
                    <Trash2 />
                  </Button>
                </div>
                <FormField id={`exp-text-${index}`} label="Ringkasan" error={errors.experience?.[index]?.text?.message}>
                  <Textarea id={`exp-text-${index}`} rows={2} placeholder="Ringkasan pencapaian atau proyek..." {...register(`experience.${index}.text`)} />
                </FormField>
              </div>
            ))}
          </CardContent>
        </Card>

        <Button type="submit" disabled={isSubmitting || uploading}>
          {isSubmitting ? "Menyimpan..." : uploading ? "Menunggu unggah foto..." : "Simpan pengaturan studio"}
        </Button>
      </form>
    </>
  )
}
