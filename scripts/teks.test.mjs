import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"
import test from "node:test"
import { HASIL, kumpulkan } from "./teks.mjs"

test("src/data/teks.json sesuai teks di kode (jalankan npm run teks bila gagal)", async () => {
  const daftar = await kumpulkan()
  assert.deepEqual(JSON.parse(await readFile(HASIL, "utf8")), daftar)
  assert.ok(daftar.includes("Lewati ke konten") && daftar.includes("Nama wajib diisi."))
})
