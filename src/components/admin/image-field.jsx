import { useRef, useState } from "react"
import { ImageIcon, Loader2, Trash2, Upload } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Progress } from "@/components/ui/progress"
import { IMAGE_TYPES, mediaService } from "@/services"
import { imageUrl } from "@/lib/image"
import { cn } from "@/lib/utils"

/**
 * Gambar produk/portofolio: unggah langsung ke Cloudinary (signature dari API) atau tempel URL manual.
 * Nilai field = URL gambar (`image_url`).
 *
 * @param {{ value: string, onChange: (v: string) => void, folder: "products"|"portfolios"|"studio"|"landing-pages", id?: string,
 *           placeholder?: string, invalid?: boolean, onBusyChange?: (busy: boolean) => void,
 *           hint?: string, uploadedText?: string }} props
 */
export function ImageField({ value, onChange, folder, id = "image_url", placeholder = "https://", invalid, onBusyChange, hint = "JPG, PNG, WebP, GIF · maks. 5 MB · rasio 16:9 paling rapi", uploadedText = "Gambar diunggah. Jangan lupa simpan perubahan." }) {
  const input = useRef(null)
  const [progress, setProgress] = useState(null) // null = tidak sedang mengunggah
  const [dragging, setDragging] = useState(false)
  const [broken, setBroken] = useState(false)
  const busy = progress !== null

  async function upload(file) {
    if (!file || busy) return
    setProgress(0)
    onBusyChange?.(true)
    try {
      const url = await mediaService.uploadImage(file, folder, { onProgress: setProgress })
      setBroken(false)
      onChange(url)
      toast.success(uploadedText)
    } catch (e) {
      toast.error(e.message)
    } finally {
      setProgress(null)
      onBusyChange?.(false)
      if (input.current) input.current.value = ""
    }
  }

  return (
    <div className="grid gap-3">
      <div
        onDragOver={(e) => {
          e.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDragging(false)
          upload(e.dataTransfer.files?.[0])
        }}
        className={cn(
          "relative grid aspect-video w-full place-items-center overflow-hidden rounded-lg border-2 border-dashed bg-muted/40 transition-colors",
          dragging && "border-brand bg-brand/5",
        )}
      >
        {value && !broken ? (
          <img src={imageUrl(value)} alt="Pratinjau gambar" className="absolute inset-0 size-full object-cover" onError={() => setBroken(true)} />
        ) : (
          <div className="flex flex-col items-center gap-2 p-4 text-center text-sm text-muted-foreground">
            <ImageIcon className="size-8" />
            <span>{broken ? "Gambar tidak bisa dimuat dari URL ini." : "Tarik gambar ke sini, atau klik Unggah."}</span>
            <span className="text-xs">{hint}</span>
          </div>
        )}
        {busy && (
          <div className="absolute inset-0 grid place-items-center bg-background/80 p-6">
            <div className="w-full max-w-xs space-y-2 text-center text-sm">
              <Loader2 className="mx-auto size-5 animate-spin" />
              <Progress value={progress} aria-label="Progres unggah" />
              <span>Mengunggah… {progress}%</span>
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" disabled={busy} onClick={() => input.current?.click()}>
          <Upload /> {value ? "Ganti gambar" : "Unggah gambar"}
        </Button>
        {value && (
          <Button type="button" variant="ghost" className="text-destructive" disabled={busy} onClick={() => onChange("")}>
            <Trash2 /> Hapus
          </Button>
        )}
        <input ref={input} type="file" accept={IMAGE_TYPES.join(",")} hidden onChange={(e) => upload(e.target.files?.[0])} />
      </div>

      <Input
        id={id}
        value={value ?? ""}
        onChange={(e) => {
          setBroken(false)
          onChange(e.target.value)
        }}
        placeholder={placeholder}
        aria-invalid={invalid}
        aria-label="URL gambar"
        disabled={busy}
      />
    </div>
  )
}
