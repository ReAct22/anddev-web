import { useEffect, useRef } from "react"
import { Link } from "react-router"
import { ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Reveal, Section, SectionHead, Seo, Stagger, StaggerItem, Text } from "@/components/site/primitives"
import { CtaBlock, ProjectCard, Testimonials } from "@/components/site/blocks"
import { WaButton } from "@/components/site/chrome"
import { SERVICES, STEPS, STACK } from "@/data/services"
import { ABOUT, PROJECTS } from "@/data/content"
import { SITE } from "@/config/site"

const REDUCE = typeof window !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches
const HEADLINE = ["Solusi", "IT", "yang", "rapi,", "dari", "ide", "sampai", "berjalan."]

function Hero() {
  const root = useRef(null)

  // Anime.js: judul muncul kata per kata, blob dekoratif melayang pelan.
  // Anime.js dimuat dinamis supaya tidak memperberat bundle awal.
  useEffect(() => {
    if (REDUCE) return
    const el = root.current
    let anims = []
    let cancelled = false
    import("animejs").then(({ animate, stagger }) => {
      if (cancelled) return
      anims = [
        animate(el.querySelectorAll("[data-word]"), {
          opacity: [0, 1],
          translateY: [28, 0],
          duration: 700,
          delay: stagger(70),
          ease: "outExpo",
        }),
        animate(el.querySelector("[data-blob=a]"), { translateY: [-14, 14], translateX: [-10, 10], duration: 4200, alternate: true, loop: true, ease: "inOutSine" }),
        animate(el.querySelector("[data-blob=b]"), { translateY: [12, -12], translateX: [10, -10], duration: 5200, alternate: true, loop: true, ease: "inOutSine" }),
      ]
    }).catch(() => el.querySelectorAll("[data-word]").forEach((w) => (w.style.opacity = 1)))
    return () => {
      cancelled = true
      anims.forEach((a) => a.revert())
    }
  }, [])

  return (
    <section ref={root} className="relative overflow-hidden pt-32 pb-16 md:pt-40 md:pb-24">
      <div className="container-page grid items-center gap-12 lg:grid-cols-[1.15fr_1fr]">
        <div>
          <Badge variant="outline" className="gap-2 py-1">
              <span className="size-2 rounded-full bg-green-500 shadow-[0_0_0_4px] shadow-green-500/20" /> Terbuka untuk proyek baru
            </Badge>
          <h1 className="mt-5 font-heading text-4xl leading-[1.1] font-bold tracking-tight sm:text-5xl lg:text-6xl" aria-label={HEADLINE.join(" ")}>
            {HEADLINE.map((w, i) => (
              <span key={i} data-word aria-hidden style={REDUCE ? undefined : { opacity: 0 }} className={`inline-block ${i === 3 ? "text-gradient" : ""}`}>
                {w}&nbsp;
              </span>
            ))}
          </h1>
          <p className="mt-5 max-w-xl text-lg text-muted-foreground">
            Halo, saya <strong className="text-foreground">{SITE.owner}</strong>. AndDev menawarkan sistem siap pakai dan jasa pengembangan: website, sistem
            informasi custom, integrasi API, hingga konsultasi teknis.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <WaButton />
            <Button asChild variant="outline" size="lg">
              <Link to="/layanan">Lihat Layanan</Link>
            </Button>
          </div>
          <div className="mt-7 flex flex-wrap gap-2">
            {["Laravel", "PHP", "React", "WhatsApp Business API"].map((t) => (
              <Badge key={t} variant="secondary">
                {t}
              </Badge>
            ))}
          </div>
        </div>

        <Reveal delay={0.15} className="relative mx-auto w-full max-w-md">
          <div data-blob="a" aria-hidden className="absolute -top-10 -left-6 size-56 rounded-full bg-brand/30 blur-3xl" />
          <div data-blob="b" aria-hidden className="absolute -right-6 -bottom-10 size-56 rounded-full bg-cyan-400/25 blur-3xl" />
          <Card className="relative gap-0 py-0 font-mono text-[13px] shadow-xl">
            <div className="flex items-center gap-1.5 border-b px-4 py-3">
              <span className="size-2.5 rounded-full bg-red-400" />
              <span className="size-2.5 rounded-full bg-yellow-400" />
              <span className="size-2.5 rounded-full bg-green-400" />
              <span className="ml-3 text-xs text-muted-foreground">routes/api.php</span>
            </div>
            <pre className="overflow-x-auto p-5 leading-relaxed" aria-label="Contoh kode Laravel">
              <code>
                <span className="text-muted-foreground">{"// Inquiry dari website langsung masuk\n"}</span>
                <span className="text-brand">Route</span>
                {"::post("}
                <span className="text-green-600 dark:text-green-400">{"'/inquiries'"}</span>
                {", \n    [InquiryController::"}
                <span className="text-brand">class</span>
                {", "}
                <span className="text-green-600 dark:text-green-400">{"'store'"}</span>
                {"]);\n\n"}
                <span className="text-muted-foreground">{"// Lalu notifikasi ke WhatsApp\n"}</span>
                {"WhatsApp::send($owner, \n    "}
                <span className="text-green-600 dark:text-green-400">{'"Inquiry baru dari {$name}"'}</span>
                {");"}
              </code>
            </pre>
          </Card>
        </Reveal>
      </div>
    </section>
  )
}

export default function Home() {
  return (
    <>
      <Seo path="/" />
      <Hero />

      <Section alt id="layanan">
        <SectionHead eyebrow="Layanan" title="Produk dan jasa, dalam satu tempat.">
          Pilih sistem yang sudah jadi, atau minta dibuatkan sesuai alur kerja bisnis Anda.{" "}
          <Link to="/layanan" className="font-medium text-brand hover:underline">
            Lihat paket & FAQ →
          </Link>
        </SectionHead>
        <Stagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SERVICES.map(({ id, icon: Icon, title, short }) => (
            <StaggerItem key={id}>
              <Card className="h-full transition-all hover:-translate-y-1 hover:shadow-lg">
                <CardContent className="space-y-3">
                  <div className="grid size-10 place-items-center rounded-lg bg-brand/10 text-brand">
                    <Icon className="size-5" />
                  </div>
                  <h3 className="font-heading font-semibold">{title}</h3>
                  <p className="text-sm text-muted-foreground">{short}</p>
                </CardContent>
              </Card>
            </StaggerItem>
          ))}
        </Stagger>
      </Section>

      <Section id="proyek">
        <SectionHead eyebrow="Proyek" title="Karya yang sudah saya bangun.">
          Beberapa sistem yang bisa Anda lihat langsung detailnya.
        </SectionHead>
        <Stagger className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {PROJECTS.map((p) => (
            <StaggerItem key={p.slug}>
              <ProjectCard project={p} />
            </StaggerItem>
          ))}
        </Stagger>
      </Section>

      <Section alt>
        <SectionHead eyebrow="Cara kerja" title="Alur yang jelas, tanpa kejutan." />
        <Stagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <StaggerItem key={s.title}>
              <Card className="h-full">
                <CardContent className="space-y-2">
                  <div className="font-heading text-3xl font-bold text-brand/40">{String(i + 1).padStart(2, "0")}</div>
                  <h3 className="font-heading font-semibold">{s.title}</h3>
                  <p className="text-sm text-muted-foreground">{s.text}</p>
                </CardContent>
              </Card>
            </StaggerItem>
          ))}
        </Stagger>
      </Section>

      <Testimonials />

      <Section>
        <div className="grid items-start gap-10 md:grid-cols-2">
          <SectionHead eyebrow="Tentang" title="Developer di balik AndDev." className="mb-0">
            <p>{ABOUT.intro}</p>
            <p className="mt-3">
              <Text>{ABOUT.story[0]}</Text>
            </p>
            <Button asChild variant="outline" className="mt-5">
              <Link to="/tentang">
                Selengkapnya <ArrowRight />
              </Link>
            </Button>
          </SectionHead>
          <Reveal>
            <h3 className="mb-4 text-sm font-semibold">Teknologi yang saya pakai</h3>
            <div className="flex flex-wrap gap-2">
              {STACK.map((t) => (
                <Badge key={t} variant="outline" className="px-3 py-1 text-sm">
                  {t}
                </Badge>
              ))}
            </div>
          </Reveal>
        </div>
      </Section>

      <CtaBlock title="Punya ide atau masalah yang perlu dibereskan?" text="Ceritakan kebutuhan Anda. Konsultasi awal untuk memahami masalahnya dulu." />
    </>
  )
}
