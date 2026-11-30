import { useFetch } from "@/hooks/use-fetch"
import { publicService } from "@/services"

// Daftar studi kasus publik dipakai Beranda, /proyek, /proyek/:slug, dan /produk.
// Disimpan sekali per kunjungan agar pindah halaman tidak memanggil API berulang.
let cache = null

function loadPortfolios() {
  cache ??= publicService.portfolios({ per_page: 100 }).catch((e) => {
    cache = null // gagal: coba lagi pada pemanggilan berikutnya
    throw e
  })
  return cache
}

export function usePortfolios() {
  const { data, loading, error, reload } = useFetch(loadPortfolios, [])
  return { portfolios: data ?? [], loading, error, reload }
}
