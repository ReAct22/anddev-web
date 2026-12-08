import { Link, useParams } from "react-router"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { PageHero, Reveal, Section, Seo, Stagger, StaggerItem, Text } from "@/components/site/primitives"
import { CtaBlock } from "@/components/site/blocks"
import { PUBLISHED_POSTS, getPost } from "@/data/content"
import { formatDate } from "@/lib/format"
import { SITE, pageUrl } from "@/config/site"
import NotFound from "./NotFound"

export function BlogList() {
  return (
    <>
      <Seo path="/blog" />
      <PageHero crumbs={[{ label: "Devlog" }]} title="Devlog & catatan teknis.">
        Perkembangan game orisinal AndDev, eksperimen shader, dan catatan teknis Unity, Godot, serta Unreal Engine.
      </PageHero>
      <Section className="pt-4 md:pt-6">
        {PUBLISHED_POSTS.length === 0 ? (
          <p className="text-muted-foreground">Belum ada artikel. Segera hadir.</p>
        ) : (
          <Stagger className="grid gap-5 md:grid-cols-2">
            {PUBLISHED_POSTS.map((p) => (
              <StaggerItem key={p.slug}>
                <Link to={`/blog/${p.slug}`} className="block h-full">
                  <Card className="h-full transition-shadow hover:shadow-lg">
                    <CardContent className="space-y-3">
                      <time className="text-xs text-muted-foreground" dateTime={p.date}>
                        {formatDate(p.date)}
                      </time>
                      <h2 className="font-heading text-xl font-semibold">{p.title}</h2>
                      <p className="text-sm text-muted-foreground">
                        <Text>{p.excerpt}</Text>
                      </p>
                      <div className="flex gap-1.5">
                        {p.tags.map((t) => (
                          <Badge key={t} variant="secondary">
                            {t}
                          </Badge>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              </StaggerItem>
            ))}
          </Stagger>
        )}
      </Section>
    </>
  )
}

export function BlogPost() {
  const { slug } = useParams()
  const post = getPost(slug)
  if (!post) return <NotFound />
  return (
    <>
      <Seo
        title={post.title}
        path={`/blog/${post.slug}`}
        description={post.excerpt}
        type="article"
        jsonLd={{ "@context": "https://schema.org", "@type": "BlogPosting", headline: post.title, datePublished: post.date, author: { "@type": "Person", name: SITE.owner }, url: pageUrl(`/blog/${post.slug}`) }}
      />
      <PageHero crumbs={[{ label: "Devlog", to: "/blog" }, { label: post.title }]} title={post.title}>
        <time dateTime={post.date}>{formatDate(post.date)}</time>
      </PageHero>
      <Section className="pt-4 md:pt-6">
        <Reveal as="article" className="max-w-2xl space-y-5 text-lg leading-relaxed">
          {post.content.map((b, i) =>
            typeof b === "string" ? (
              <p key={i}>
                <Text>{b}</Text>
              </p>
            ) : b.h ? (
              <h2 key={i} className="pt-4 font-heading text-2xl font-semibold">
                {b.h}
              </h2>
            ) : (
              <pre key={i} className="overflow-x-auto rounded-xl border bg-muted p-4 text-sm">
                <code>{b.code}</code>
              </pre>
            ),
          )}
        </Reveal>
      </Section>
      <CtaBlock title="Ingin diskusi teknis atau kolaborasi?" text="Kami terbuka untuk bertukar pikiran maupun membantu produksi game Anda." />
    </>
  )
}
