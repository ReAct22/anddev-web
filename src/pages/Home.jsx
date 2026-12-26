import { Link } from "react-router"
import { Mail } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Reveal, Section, Seo } from "@/components/site/primitives"
import { ProjectCard, Testimonials } from "@/components/site/blocks"
import { AltContactButton, KonsultasiButton } from "@/components/site/chrome"
import { GAME_SERVICES, WEB_SERVICES } from "@/data/services"
import { FEATURED_GAME } from "@/data/featured-game"
import { SITE, waLink } from "@/config/site"
import { usePortfolios } from "@/hooks/use-portfolios"
import { useT } from "@/lib/bahasa"

const IMG = "/img/the-fantasy"
const textLink = "inline-flex min-h-11 items-center font-semibold underline decoration-brand decoration-2 underline-offset-4 hover:text-brand"

/** Layar pertama untuk calon klien. Tokoh The Fantasy jadi bukti karya sendiri (DESIGN.md). */
function Hero() {
  const t = useT()
  return (
    <section className="dark relative isolate overflow-hidden bg-stage pt-16 text-foreground">
      <div className="container-page grid lg:min-h-[min(44rem,calc(100svh-4rem))] lg:grid-cols-[1.15fr_1fr]">
        <div className="relative z-10 self-center py-12 sm:pt-16 lg:py-20">
          <h1 className="font-display text-[2.1rem] leading-[1.06] sm:text-5xl xl:text-6xl">{t("Website, sistem, dan game sesuai kebutuhan Anda.")}</h1>
          <p className="mt-5 max-w-xl text-lg text-foreground/80">
            {t("Ceritakan masalahnya, kami bantu tentukan apa yang perlu dibuat. Dikerjakan langsung oleh {owner}, dengan lingkup, waktu, dan biaya tertulis sebelum mulai.", { owner: SITE.owner })}
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <KonsultasiButton className="bg-brand text-brand-foreground hover:bg-brand/85" />
            <Button asChild size="lg" variant="outline">
              <Link to="/layanan">{t("Lihat layanan dan paket")}</Link>
            </Button>
          </div>
        </div>

        {/* Di HP adegan ini berada di bawah teks; di desktop memenuhi sisi kanan hero. */}
        <div className="relative -mx-5 h-72 sm:h-96 lg:absolute lg:inset-y-0 lg:right-0 lg:mx-0 lg:h-auto lg:w-[58%]">
          <img
            src={`${IMG}/kristal.webp`}
            alt=""
            width={880}
            height={520}
            fetchPriority="high"
            className="absolute inset-0 size-full object-cover object-[50%_20%]"
          />
          {/* Gradasi tinta ke transparan: menjaga teks terbaca dan menyatukan gambar dengan panggung. */}
          <div aria-hidden className="absolute inset-0 bg-[linear-gradient(to_bottom,var(--stage),transparent_35%,transparent_60%,var(--stage))] lg:bg-[linear-gradient(to_right,var(--stage),transparent_55%),linear-gradient(to_top,var(--stage),transparent_30%)]" />
          <div className="absolute inset-x-0 bottom-0 flex h-[88%] items-end justify-center lg:h-[74%] lg:justify-end lg:pr-[14%]">
            <img src={`${IMG}/kaelen.webp`} alt={t("Kaelen, tokoh utama The Fantasy")} width={296} height={704} className="h-full w-auto [image-rendering:pixelated]" />
            <img src={`${IMG}/seraphina.webp`} alt={t("Seraphina, arwah yang menuntun Kaelen")} width={296} height={688} className="-ml-[4%] h-[96%] w-auto [image-rendering:pixelated]" />
          </div>
        </div>
      </div>
    </section>
  )
}

function Shot({ name, alt, sizes, className }) {
  return (
    <img
      src={`${IMG}/${name}-800.webp`}
      srcSet={`${IMG}/${name}-800.webp 800w, ${IMG}/${name}-1600.webp 1600w`}
      sizes={sizes}
      alt={alt}
      width={1600}
      height={900}
      loading="lazy"
      decoding="async"
      className={`pixel-cut aspect-video w-full object-cover ${className ?? ""}`}
    />
  )
}

function Fantasy() {
  const t = useT()
  const { portfolios } = usePortfolios()
  // Halaman detail hanya ditautkan bila proyeknya sudah ditayangkan, supaya tidak berujung 404
  const adaDetail = portfolios.some((p) => p.slug === FEATURED_GAME.slug)
  return (
    <section id="the-fantasy" className="dark scroll-mt-16 bg-stage pb-16 text-foreground md:pb-28">
      <div className="container-page">
        <div className="grid gap-3 pt-14 md:grid-cols-2 md:gap-12 md:pt-24">
          <h2 className="font-display text-3xl leading-tight md:text-5xl">{t("Game kami sendiri: {game}", { game: FEATURED_GAME.title })}</h2>
          <p className="max-w-prose text-lg text-foreground/80">
            {t("Sepuluh tahun Kabut Veil menelan Aethelgard. Kaelen kembali dengan serpihan segel di dadanya, menebas jalan sampai ke takhta yang retak.")}
          </p>
        </div>
        <Reveal className="mt-8 md:mt-12">
          <Shot name="vaelen" sizes="(min-width: 1160px) 1120px, 100vw" alt={t("Kaelen melawan boss Grand Inquisitor Vaelen di aula batu")} />
        </Reveal>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:mt-6 lg:grid-cols-[1fr_1fr_1.1fr] lg:gap-6">
          <Shot name="mira" sizes="(min-width: 1024px) 350px, (min-width: 640px) 50vw, 100vw" alt={t("Dialog dengan Mira, pandai besi di benteng Ashborn")} />
          <Shot name="mire" sizes="(min-width: 1024px) 350px, (min-width: 640px) 50vw, 100vw" alt={t("Kaelen menjelajahi rawa Sunken Mire of Vespera")} />
          <div className="sm:col-span-2 lg:col-span-1 lg:row-span-2 lg:pl-4">
            <dl className="divide-y border-y">
              {FEATURED_GAME.facts.map(([k, v]) => (
                <div key={k} className="grid grid-cols-[5.5rem_1fr] gap-3 py-2.5">
                  <dt className="text-muted-foreground">{t(k)}</dt>
                  <dd>{t(v)}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 sm:col-span-2">
            {FEATURED_GAME.downloadUrl ? (
              <Button asChild size="lg" className="bg-brand text-brand-foreground hover:bg-brand/85">
                <a href={FEATURED_GAME.downloadUrl} target="_blank" rel="noopener noreferrer">
                  {t("Unduh di itch.io")}
                </a>
              </Button>
            ) : (
              <a className={textLink} href={waLink(t("Halo Andrean, saya mau main {game}. Boleh minta tautan unduhnya?", { game: FEATURED_GAME.title }))} target="_blank" rel="noopener noreferrer">
                {t("Minta tautan unduh lewat WhatsApp")}
              </a>
            )}
            {FEATURED_GAME.trailerUrl && (
              <a className={textLink} href={FEATURED_GAME.trailerUrl} target="_blank" rel="noopener noreferrer">
                {t("Tonton trailer {game}", { game: FEATURED_GAME.title })}
              </a>
            )}
            {adaDetail && (
              <Link to={`/proyek/${FEATURED_GAME.slug}`} className={textLink}>
                {t("Lihat detail {game}", { game: FEATURED_GAME.title })}
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

function ServiceRows({ items }) {
  const t = useT()
  return (
    <ul className="divide-y border-y">
      {items.map((s) => (
        <li key={s.id}>
          <Link to={`/layanan#${s.id}`} className="group grid gap-1 py-5 sm:grid-cols-[1fr_1.2fr] sm:gap-8">
            <span className="text-lg font-bold underline decoration-transparent decoration-2 underline-offset-4 group-hover:decoration-brand">{t(s.title)}</span>
            <span className="text-muted-foreground">{t(s.short)}</span>
          </Link>
        </li>
      ))}
    </ul>
  )
}

/** Proyek selain game unggulan. Tidak tampil selama API hanya berisi The Fantasy. */
function OtherProjects() {
  const t = useT()
  const { portfolios } = usePortfolios()
  const others = portfolios.filter((p) => p.slug !== FEATURED_GAME.slug).slice(0, 4)
  if (!others.length) return null
  return (
    <Section className="pt-0 md:pt-0">
      <h2 className="mb-8 font-display text-2xl md:text-3xl">{t("Proyek lain")}</h2>
      <div className="grid gap-x-8 gap-y-14 md:grid-cols-2">
        {others.map((p) => (
          <ProjectCard key={p.slug} project={p} wide={others.length === 1} />
        ))}
      </div>
    </Section>
  )
}

export default function Home() {
  const t = useT()
  return (
    <>
      <Seo path="/" />
      <Hero />

      <Section id="layanan">
        <div className="grid gap-8 lg:grid-cols-[1fr_2fr] lg:gap-16">
          <div>
            <h2 className="font-display text-3xl leading-tight md:text-4xl">{t("Yang kami kerjakan untuk klien")}</h2>
            <Link to="/layanan#paket" className={`${textLink} mt-3`}>
              {t("Bandingkan isi paket")}
            </Link>
          </div>
          <div>
            <h3 className="mb-3 text-muted-foreground">{t("Web dan sistem")}</h3>
            <ServiceRows items={WEB_SERVICES} />
            <h3 className="mt-10 mb-3 text-muted-foreground">{t("Game")}</h3>
            <ServiceRows items={GAME_SERVICES.slice(0, 2)} />
          </div>
        </div>
      </Section>

      <OtherProjects />
      <Fantasy />
      <Testimonials />

      <section className="border-t bg-card">
        <div className="container-page grid gap-10 py-14 md:grid-cols-[1.4fr_1fr] md:gap-16 md:py-20">
          <div>
            <h2 className="max-w-xl font-display text-2xl leading-snug md:text-3xl">{t("Anda berbicara langsung dengan yang menulis kodenya.")}</h2>
            <p className="mt-4 max-w-prose text-muted-foreground">
              {t("AndDev usaha perorangan, belum PT atau CV. Semua proyek dibahas, dikerjakan, dan dirawat oleh Andrean sendiri. Lingkup, waktu, dan biaya ditulis di penawaran sebelum pengerjaan dimulai.")}
            </p>
            <Link to="/tentang" className={`${textLink} mt-3`}>
              {t("Tentang AndDev")}
            </Link>
          </div>
          <div className="flex flex-col items-start gap-3">
            <KonsultasiButton className="w-full sm:w-64" />
            <AltContactButton className="w-full sm:w-64" />
            <a className="inline-flex min-h-11 items-center gap-2 hover:text-brand" href={`mailto:${SITE.email}`}>
              <Mail aria-hidden className="size-4" /> {SITE.email}
            </a>
          </div>
        </div>
      </section>
    </>
  )
}
