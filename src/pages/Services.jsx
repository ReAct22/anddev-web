import { Link } from "react-router"
import { Button } from "@/components/ui/button"
import { PageHero, Section, SectionHead, Seo, Text, isTodo } from "@/components/site/primitives"
import { CheckList, CtaBlock, FaqList } from "@/components/site/blocks"
import { AltContactButton, KonsultasiButton } from "@/components/site/chrome"
import { GAME_SERVICES, PLANS, SERVICES, STEPS, WEB_SERVICES } from "@/data/services"
import { FAQ } from "@/data/faq"
import { FEATURED_GAME } from "@/data/featured-game"
import { SITE } from "@/config/site"
import { useT } from "@/lib/bahasa"

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "FAQPage",
      mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
    ...SERVICES.map((s) => ({
      "@type": "Service",
      name: s.title,
      description: s.long,
      provider: { "@type": "Organization", "@id": `${SITE.url}/#organization`, name: SITE.name, url: `${SITE.url}/` },
      areaServed: "ID",
    })),
  ],
}

const inlineLink = "font-semibold underline decoration-brand decoration-2 underline-offset-4 hover:text-brand"

export default function Services() {
  const t = useT()
  return (
    <>
      <Seo path="/layanan" jsonLd={jsonLd} />
      <PageHero crumbs={[{ label: t("Layanan") }]} title={t("Website, sistem, dan game yang dibuat sesuai kebutuhan Anda")}>
        <p>{t("Ceritakan masalahnya dulu. Kami bantu tentukan apa yang perlu dibuat, lalu menuliskan lingkup, waktu, dan biayanya sebelum mulai.")}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <KonsultasiButton className="bg-brand text-brand-foreground hover:bg-brand/85" />
          <AltContactButton text={t("Halo Andrean, saya mau tanya soal layanan AndDev.")} />
        </div>
      </PageHero>

      <Section className="pt-6 md:pt-10">
        <SectionHead title={t("Web dan sistem")} className="mb-4 md:mb-6" />
        <div className="divide-y border-y">
          {WEB_SERVICES.map((s) => (
            <div key={s.id} id={s.id} className="grid scroll-mt-20 gap-4 py-8 md:grid-cols-[1.2fr_1fr] md:gap-12">
              <div>
                <h3 className="text-xl font-bold">{t(s.title)}</h3>
                <p className="mt-2 max-w-prose text-muted-foreground">{t(s.long)}</p>
                <Link to={`/kontak?layanan=${s.service}`} aria-label={t("Tanyakan layanan ini: {title}", { title: t(s.title) })} className={`${inlineLink} mt-2 inline-flex min-h-11 items-center`}>
                  {t("Tanyakan layanan ini")}
                </Link>
              </div>
              <CheckList items={s.deliverables} />
            </div>
          ))}
        </div>
      </Section>

      {/* Paket berupa baris yang bisa dibandingkan. Tidak ada paket "terlaris" karena belum ada data penjualannya. */}
      <Section alt id="paket">
        <SectionHead title={t("Isi paket web")}>{t("Biaya mengikuti kebutuhan dan tertulis di penawaran. Waktu dihitung setelah bahan dari Anda lengkap.")}</SectionHead>
        <div className="divide-y border-y">
          {PLANS.map((p) => (
            <div key={p.id} className="grid gap-5 py-7 md:grid-cols-2 md:gap-8 lg:grid-cols-[1.1fr_1.4fr_auto] lg:items-start">
              <div>
                <h3 className="text-xl font-bold">{t(p.title)}</h3>
                <p className="mt-1 text-muted-foreground">{t(p.subtitle)}</p>
                <p className="mt-3">
                  <span className="text-muted-foreground">{t("Waktu:")} </span>
                  {t(p.time)}
                </p>
                <Text className={isTodo(p.price) ? undefined : "mt-1 block text-lg font-bold"}>{p.price}</Text>
              </div>
              <CheckList items={p.features} />
              <Button asChild size="lg" variant="outline" className="justify-self-start md:col-start-2 lg:col-start-auto">
                <Link to={`/kontak?paket=${p.id}`} aria-label={t("Minta penawaran {title}", { title: t(p.title) })}>
                  {t("Minta penawaran")}
                </Link>
              </Button>
            </div>
          ))}
        </div>
      </Section>

      <Section id="game">
        <div className="grid gap-8 lg:grid-cols-[1fr_1.5fr] lg:gap-16">
          <div className="lg:sticky lg:top-24 lg:self-start">
            <h2 className="font-display text-2xl leading-tight sm:text-3xl md:text-4xl">{t("Game")}</h2>
            <img
              src="/img/the-fantasy/mira-800.webp"
              alt={t("Cuplikan The Fantasy: percakapan dengan Mira, pandai besi")}
              width={1600}
              height={900}
              loading="lazy"
              decoding="async"
              className="pixel-cut mt-5 aspect-video w-full object-cover"
            />
            <p className="mt-3 text-muted-foreground">
              {t("Contoh kerja kami:")}{" "}
              <Link className={`${inlineLink} text-foreground`} to={`/proyek/${FEATURED_GAME.slug}`}>
                {FEATURED_GAME.title}
              </Link>
              , {t("dibuat dengan Unity.")}
            </p>
          </div>
          <div className="space-y-10">
            {GAME_SERVICES.map((s) => (
              <div key={s.id} id={s.id} className="scroll-mt-24">
                <h3 className="text-xl font-bold">{t(s.title)}</h3>
                <p className="mt-1 max-w-prose text-muted-foreground">
                  {t(s.short)} {t(s.long)}
                </p>
                <CheckList className="mt-3" items={s.deliverables} />
              </div>
            ))}
            <Button asChild size="lg" variant="outline">
              <Link to="/kontak?layanan=game">{t("Ceritakan ide game Anda")}</Link>
            </Button>
          </div>
        </div>
      </Section>

      <Section alt id="alur">
        <SectionHead title={t("Alur kerja")} />
        <ol className="grid gap-x-6 gap-y-6 sm:grid-cols-2 lg:grid-cols-5">
          {STEPS.map((s, i) => (
            <li key={s.title} className="border-t-2 border-foreground pt-3">
              <h3 className="font-bold">
                {i + 1}. {t(s.title)}
              </h3>
              <p className="mt-1 text-muted-foreground">{t(s.text)}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section id="faq">
        <div className="mx-auto max-w-3xl">
          <SectionHead title={t("Tanya jawab")} className="mb-6 md:mb-8" />
          <FaqList />
        </div>
      </Section>

      <CtaBlock title={t("Belum yakin butuh yang mana?")} text={t("Ceritakan kondisinya sekarang. Kalau ternyata belum perlu sistem baru, kami akan bilang begitu.")} />
    </>
  )
}
