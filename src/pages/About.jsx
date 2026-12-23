import { useEffect, useState } from "react"
import { Link } from "react-router"
import { Button } from "@/components/ui/button"
import { PageHero, Section, SectionHead, Seo, Text, TodoHint, filled } from "@/components/site/primitives"
import { CtaBlock } from "@/components/site/blocks"
import { ABOUT } from "@/data/content"
import { STACK } from "@/data/services"
import { SITE } from "@/config/site"
import { imageUrl } from "@/lib/image"
import { publicService } from "@/services"
import { useT } from "@/lib/bahasa"
import { teks } from "@/lib/teks"

const DEFAULT_STUDIO = {
  title: teks("Tentang AndDev"),
  intro: ABOUT.intro,
  story: ABOUT.story,
  photo: ABOUT.photo,
  stack: STACK,
  values: ABOUT.values,
  experience: ABOUT.experience,
}

export default function About() {
  const t = useT()
  const [studio, setStudio] = useState(DEFAULT_STUDIO)

  useEffect(() => {
    let active = true
    publicService
      .studio()
      .then((res) => {
        if (!active || !res?.data) return
        const d = res.data
        setStudio({
          title: d.title || DEFAULT_STUDIO.title,
          intro: d.intro || DEFAULT_STUDIO.intro,
          story: d.story?.length ? d.story : DEFAULT_STUDIO.story,
          photo: d.photo || DEFAULT_STUDIO.photo,
          stack: d.stack?.length ? d.stack : DEFAULT_STUDIO.stack,
          values: d.values?.length ? d.values : DEFAULT_STUDIO.values,
          experience: d.experience?.length ? d.experience : DEFAULT_STUDIO.experience,
        })
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [])

  // Di produksi isi yang masih "TODO:" dianggap kosong, jadi barisnya tidak ditampilkan
  const story = studio.story.filter(filled)
  const experience = studio.experience.filter((e) => filled(e.title))

  return (
    <>
      <Seo path="/tentang" type="profile" />
      <PageHero crumbs={[{ label: t("Studio") }]} title={t(studio.title)} />

      <Section className="pt-2 md:pt-4">
        <div className={studio.photo ? "grid items-start gap-10 md:grid-cols-[1fr_1.4fr] md:gap-16" : "max-w-3xl"}>
          {studio.photo && (
            <img src={imageUrl(studio.photo)} alt={SITE.owner} width={800} height={1000} fetchPriority="high" className="pixel-cut aspect-[4/5] w-full max-w-sm object-cover" />
          )}
          <div className="space-y-4 text-lg leading-relaxed">
            {!studio.photo && <TodoHint>Pasang foto lewat Admin › Studio</TodoHint>}
            <p className="text-xl leading-relaxed md:text-2xl md:leading-relaxed">{t(studio.intro)}</p>
            {story.map((s, i) => (
              <p key={i} className="text-muted-foreground">
                <Text>{s}</Text>
              </p>
            ))}
            <p className="text-muted-foreground">{t("Yang biasa dipakai:")} {studio.stack.join(", ")}.</p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Button asChild size="lg" className="bg-brand text-brand-foreground hover:bg-brand/85">
                <Link to="/kontak">{t("Hubungi Andrean")}</Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link to="/proyek">{t("Lihat game kami")}</Link>
              </Button>
            </div>
          </div>
        </div>
      </Section>

      <Section alt>
        <SectionHead title={t("Cara kami bekerja")} />
        <dl className="divide-y border-y">
          {studio.values.map((v) => (
            <div key={v.title} className="grid gap-1 py-6 md:grid-cols-[1fr_2fr] md:gap-12">
              <dt className="text-lg font-bold">{t(v.title)}</dt>
              <dd className="max-w-prose text-muted-foreground">{t(v.text)}</dd>
            </div>
          ))}
        </dl>
      </Section>

      {experience.length > 0 && (
        <Section>
          <SectionHead title={t("Perjalanan")} />
          <ol className="space-y-8">
            {experience.map((e, i) => (
              <li key={i} className="grid gap-1 md:grid-cols-[1fr_2fr] md:gap-12">
                <div className="text-muted-foreground">
                  <Text>{e.period}</Text>
                </div>
                <div>
                  <h3 className="text-lg font-bold">
                    <Text>{e.title}</Text>
                  </h3>
                  <p className="max-w-prose text-muted-foreground">
                    <Text>{e.text}</Text>
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </Section>
      )}

      <CtaBlock title={t("Mau ngobrol dulu?")} text={t("Konsultasi pertama gratis, 45 menit, dan tidak mengikat.")} />
    </>
  )
}
