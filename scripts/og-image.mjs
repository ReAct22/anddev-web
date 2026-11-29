// Membuat public/og-image.png (1200x630) dari public/og-image.svg. Jalan otomatis sebelum build.
// Ubah desainnya di og-image.svg, lalu `npm run og`.
import { readFile } from "node:fs/promises"
import { fileURLToPath } from "node:url"
import sharp from "sharp"

const src = fileURLToPath(new URL("../public/og-image.svg", import.meta.url))
const out = fileURLToPath(new URL("../public/og-image.png", import.meta.url))
await sharp(await readFile(src), { density: 144 }).resize(1200, 630).png({ compressionLevel: 9 }).toFile(out)
console.log("og-image.png dibuat")
