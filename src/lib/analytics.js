// Analytics ringan. Aktif hanya di build produksi dan bila variabelnya diisi di .env.
//   VITE_PLAUSIBLE_DOMAIN=anddev.id      -> Plausible (tanpa cookie, disarankan)
//   VITE_GA_ID=G-XXXXXXX                  -> Google Analytics 4
// Halaman /admin, /portal, dan preview landing page tidak dilacak.

const env = import.meta.env

function addScript(src, attrs = {}) {
  const s = document.createElement("script")
  s.src = src
  s.defer = true
  Object.entries(attrs).forEach(([k, v]) => s.setAttribute(k, v))
  document.head.appendChild(s)
}

export function initAnalytics() {
  if (!env.PROD) return
  if (/^\/(admin|portal|p\/preview)/.test(location.pathname)) return

  if (env.VITE_PLAUSIBLE_DOMAIN) {
    addScript("https://plausible.io/js/script.js", { "data-domain": env.VITE_PLAUSIBLE_DOMAIN })
  }
  if (env.VITE_GA_ID) {
    addScript(`https://www.googletagmanager.com/gtag/js?id=${env.VITE_GA_ID}`)
    window.dataLayer = window.dataLayer || []
    window.gtag = function () {
      window.dataLayer.push(arguments)
    }
    window.gtag("js", new Date())
    window.gtag("config", env.VITE_GA_ID)
  }
}
