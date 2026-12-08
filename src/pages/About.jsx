import { useEffect, useState } from "react"
import { Link } from "react-router"
import { UserRound } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { PageHero, Reveal, Section, SectionHead, Seo, Stagger, StaggerItem, Text, TodoHint } from "@/components/site/primitives"
import { CtaBlock } from "@/components/site/blocks"
import { ABOUT } from "@/data/content"
import { STACK } from "@/data/services"
import { SITE } from "@/config/site"
import { imageUrl } from "@/lib/image"
import { publicService } from "@/services"

const DEFAULT_STUDIO = {
  title: "AndDev Game Studio.",
  intro: ABOUT.intro,
  story: ABOUT.story,
  photo: ABOUT.photo,
  stack: STACK,
  values: ABOUT.values,
  experience: ABOUT.experience,
}

export default function About() {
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

  return (
    <>
      <Seo path="/tentang" type="profile" />
      <PageHero crumbs={[{ label: "Studio" }]} title={studio.title} />

      <Section className="pt-4 md:pt-6">
        <div className="grid items-start gap-12 md:grid-cols-[1fr_1.4fr]">
          <Reveal className="mx-auto w-full max-w-sm">
            {studio.photo ? (
              <img src={imageUrl(studio.photo)} alt={SITE.owner} width={800} height={1000} className="aspect-[4/5] w-full rounded-2xl border object-cover shadow-lg" />
            ) : (
              <div className="grid aspect-[4/5] w-full place-items-center rounded-2xl border bg-[linear-gradient(160deg,color-mix(in_oklch,var(--brand)_20%,var(--muted)),var(--muted))] text-muted-foreground">
                <span className="flex flex-col items-center gap-3 p-6 text-center text-sm">
                  <UserRound className="size-12" />
                  <TodoHint>Pasang foto studio atau founder lewat Admin › Studio</TodoHint>
                </span>
              </div>
            )}
          </Reveal>
          <Reveal delay={0.1} className="space-y-4 text-lg leading-relaxed">
            <p>{studio.intro}</p>
            {studio.story.map((s, i) => (
              <p key={i} className="text-muted-foreground">
                <Text>{s}</Text>
              </p>
            ))}
            <div className="flex flex-wrap gap-2 pt-2">
              {studio.stack.map((t) => (
                <Badge key={t} variant="outline" className="px-3 py-1">
                  {t}
                </Badge>
              ))}
            </div>
            <div className="flex gap-3 pt-3">
              <Button asChild size="lg">
                <Link to="/kontak">Ajak kolaborasi</Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link to="/proyek">Lihat showcase game</Link>
              </Button>
            </div>
          </Reveal>
        </div>
      </Section>

      <Section alt>
        <SectionHead eyebrow="Prinsip Studio" title="Cara kami membangun game." />
        <Stagger className="grid gap-4 md:grid-cols-3">
          {studio.values.map((v) => (
            <StaggerItem key={v.title}>
              <Card className="h-full">
                <CardContent className="space-y-2">
                  <h3 className="font-heading font-semibold">{v.title}</h3>
                  <p className="text-sm text-muted-foreground">{v.text}</p>
                </CardContent>
              </Card>
            </StaggerItem>
          ))}
        </Stagger>
      </Section>

      <Section>
        <SectionHead eyebrow="Perjalanan" title="Jejak langkah studio." />
        <ol className="relative space-y-8 border-l pl-6">
          {studio.experience.map((e, i) => (
            <Reveal as="li" key={i} className="relative">
              <span className="absolute top-1.5 -left-[31px] size-3 rounded-full bg-brand ring-4 ring-background" />
              <div className="text-sm text-muted-foreground">
                <Text>{e.period}</Text>
              </div>
              <h3 className="font-heading font-semibold">
                <Text>{e.title}</Text>
              </h3>
              <p className="text-sm text-muted-foreground">
                <Text>{e.text}</Text>
              </p>
            </Reveal>
          ))}
        </ol>
      </Section>

      <CtaBlock title="Mari ngobrol soal ide game Anda." text="Diskusi awal seputar konsep, engine, maupun peluang kolaborasi tanpa komitmen." />
    </>
  )
}
