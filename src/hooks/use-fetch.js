import { useCallback, useEffect, useRef, useState } from "react"

// Memanggil fungsi service dan menyimpan { data, meta, loading, error }. `deps` memicu ulang.
// `refreshMs`: muat ulang diam-diam secara berkala (mis. agar signed URL file tidak kedaluwarsa).
export function useFetch(fn, deps = [], { enabled = true, refreshMs = 0 } = {}) {
  const [state, setState] = useState({ data: null, meta: null, loading: enabled, error: null })
  const fnRef = useRef(fn)
  fnRef.current = fn
  const seq = useRef(0)

  const run = useCallback(async () => {
    const id = ++seq.current
    setState((s) => ({ ...s, loading: true, error: null }))
    try {
      const res = await fnRef.current()
      if (id === seq.current) setState({ data: res?.data ?? null, meta: res?.meta ?? null, loading: false, error: null })
    } catch (error) {
      if (id === seq.current) setState((s) => ({ ...s, loading: false, error }))
    }
  }, [])

  useEffect(() => {
    if (enabled) run()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, ...deps])

  useEffect(() => {
    if (!enabled || !refreshMs) return
    const silent = async () => {
      if (document.hidden) return
      const id = ++seq.current
      try {
        const res = await fnRef.current()
        if (id === seq.current) setState((s) => ({ ...s, data: res?.data ?? null, meta: res?.meta ?? null }))
      } catch {
        // Biarkan data lama; error tampil saat muat ulang berikutnya
      }
    }
    const t = setInterval(silent, refreshMs)
    return () => clearInterval(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, refreshMs, ...deps])

  return { ...state, reload: run, setData: (data) => setState((s) => ({ ...s, data })) }
}
