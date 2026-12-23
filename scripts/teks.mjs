// Daftar teks situs utama yang bisa diterjemahkan -> src/data/teks.json (dipakai Admin › Terjemahan).
// Sumbernya t("...") / teks("...") di kode publik dan isi src/data. Jalankan: npm run teks
import { readFile, readdir, writeFile } from "node:fs/promises"
import { dirname, join } from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"
import { ABOUT, PUBLISHED_POSTS } from "../src/data/content.js"
import { FAQ } from "../src/data/faq.js"
import { FEATURED_GAME } from "../src/data/featured-game.js"
import { PLANS, SERVICES, SERVICE_OPTIONS, STEPS } from "../src/data/services.js"

const root = join(dirname(fileURLToPath(import.meta.url)), "..")
export const HASIL = join(root, "src/data/teks.json")

async function dariKode() {
  const jsx = async (dir) => (await readdir(join(root, dir))).filter((f) => f.endsWith(".jsx")).map((f) => `${dir}/${f}`)
  const files = [...(await jsx("src/components/site")), ...(await jsx("src/pages")), "src/components/route-error.jsx", "src/lib/api.js"]
  const isi = await Promise.all(files.map((f) => readFile(join(root, f), "utf8")))
  return isi.flatMap((s) => [...s.matchAll(/\b(?:t|teks)\(\s*("(?:[^"\\]|\\.)*")/g)].map((m) => JSON.parse(m[1])))
}

export async function kumpulkan() {
  const seo = Object.values(JSON.parse(await readFile(join(root, "src/data/seo.json"), "utf8")))
  const semua = [
    ...(await dariKode()),
    ...SERVICES.flatMap((s) => [s.title, s.short, s.long, ...s.deliverables]),
    ...SERVICE_OPTIONS.map((o) => o.label),
    ...PLANS.flatMap((p) => [p.title, p.subtitle, p.price, p.time, ...p.features]),
    ...STEPS.flatMap((s) => [s.title, s.text]),
    ...FAQ.flatMap((f) => [f.q, f.a]),
    ...FEATURED_GAME.facts.flat(),
    ABOUT.intro,
    ...ABOUT.story,
    ...ABOUT.values.flatMap((v) => [v.title, v.text]),
    ...ABOUT.experience.flatMap((e) => [e.period, e.title, e.text]),
    ...PUBLISHED_POSTS.flatMap((p) => [p.title, p.excerpt, ...p.content.map((b) => (typeof b === "string" ? b : b.h))]),
    ...seo.flatMap((s) => [s.title, s.fullTitle, s.description]),
  ]
  return [...new Set(semua.filter((s) => s && !s.startsWith("TODO:")).map((s) => s.trim()))]
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const daftar = await kumpulkan()
  await writeFile(HASIL, `${JSON.stringify(daftar, null, 2)}\n`)
  console.log(`teks: ${daftar.length} teks`)
}
