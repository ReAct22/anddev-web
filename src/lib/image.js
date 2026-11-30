// Ukuran gambar untuk URL Cloudinary: sisipkan transformasi setelah "/upload/" (README-API.md, upload gambar).
// URL lain (path /img/..., hosting luar) dikembalikan apa adanya.
const CLOUDINARY = /^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(.+)$/

export function imageUrl(url, transform = "f_auto,q_auto,w_800") {
  const m = typeof url === "string" ? url.match(CLOUDINARY) : null
  return m ? `${m[1]}${transform}/${m[2]}` : url
}

export const thumbUrl = (url) => imageUrl(url, "f_auto,q_auto,w_160,h_100,c_fill")
// Open Graph: 1200x630, dipotong ke tengah
export const ogImageUrl = (url) => imageUrl(url, "f_jpg,q_auto,w_1200,h_630,c_fill")
