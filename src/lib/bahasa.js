// Bahasa situs utama. Teks Indonesia di kode sekaligus menjadi kunci kamus; hasil Inggrisnya dari API
// (Admin › Terjemahan). Teks yang belum punya terjemahan tampil dalam bahasa Indonesia.
import { useCallback, useSyncExternalStore } from "react"
import { publicService } from "@/services"

const KEY_BAHASA = "anddev_bahasa"
const KEY_KAMUS = "anddev_kamus"

function baca(key) {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}
function simpan(key, value) {
  try {
    localStorage.setItem(key, value)
  } catch {
    // Penyimpanan diblokir atau penuh: pilihan hanya berlaku selama tab terbuka
  }
}
function kamusTersimpan() {
  try {
    return JSON.parse(baca(KEY_KAMUS)) ?? {}
  } catch {
    return {}
  }
}

const buat = (pilihan, kamus) => {
  const tersedia = Object.keys(kamus).length > 0
  return { pilihan, kamus, tersedia, bahasa: tersedia && pilihan === "en" ? "en" : "id" }
}

// ?lang=en pada tautan mengalahkan pilihan yang tersimpan
const dariTautan = new URLSearchParams(window.location.search).get("lang")
let state = buat(["id", "en"].includes(dariTautan) ? dariTautan : baca(KEY_BAHASA), kamusTersimpan())

const pendengar = new Set()
function ubah(baru) {
  state = baru
  pendengar.forEach((fn) => fn())
}
const langganan = (fn) => {
  pendengar.add(fn)
  return () => pendengar.delete(fn)
}

export function gantiBahasa(bahasa) {
  simpan(KEY_BAHASA, bahasa)
  ubah(buat(bahasa, state.kamus))
}

let dimuat = false
/** Ambil kamus terbaru sekali per kunjungan. Gagal = pakai yang tersimpan. */
export async function muatKamus() {
  if (dimuat) return
  dimuat = true
  try {
    const { data } = await publicService.translations()
    simpan(KEY_KAMUS, JSON.stringify(data))
    ubah(buat(state.pilihan, data))
  } catch {
    dimuat = false
  }
}

/** { bahasa: "id" | "en", tersedia } */
export const useBahasa = () => useSyncExternalStore(langganan, () => state)

/**
 * t("Halo {nama}", { nama }). Tulis teksnya langsung sebagai string berkutip ganda supaya terbaca
 * `npm run teks`; variabel lewat argumen kedua, jangan disambung dengan + atau ${}.
 */
export function useT() {
  const { bahasa, kamus } = useBahasa()
  return useCallback(
    (teks, vars) => {
      if (typeof teks !== "string") return teks
      const kunci = teks.trim()
      const hasil = bahasa === "en" && Object.hasOwn(kamus, kunci) ? kamus[kunci] : teks
      return vars ? hasil.replace(/{(\w+)}/g, (asli, k) => vars[k] ?? asli) : hasil
    },
    [bahasa, kamus],
  )
}
