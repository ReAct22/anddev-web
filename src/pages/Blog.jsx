import { Link, useParams } from "react-router"
import { PageHero, Section, Seo, Text } from "@/components/site/primitives"
import { CtaBlock } from "@/components/site/blocks"
import { PUBLISHED_POSTS, getPost } from "@/data/content"
import { formatDate } from "@/lib/format"
import { SITE, pageUrl } from "@/config/site"
import NotFound from "./NotFound"

export function BlogList() {
  return (
    <>
      <Seo path="/blog" />
      <PageHero crumbs={[{ label: "Devlog" }]} title="Devlog dan catatan teknis">
        Perkembangan game AndDev dan catatan teknis dari proyek yang kami kerjakan.
      </PageHero>
      <Section className="pt-4 md:pt-6">
        {PUBLISHED_POSTS.length === 0 ? (
          <p className="text-muted-foreground">Belum ada artikel yang terbit.</p>
        ) : (
          <ul className="divide-y border-y">
            {PUBLISHED_POSTS.map((p) => (
              <li key={p.slug}>
                <Link to={`/blog/${p.slug}`} className="group grid gap-2 py-6 md:grid-cols-[10rem_1fr] md:gap-8">
                  <time className="text-muted-foreground" dateTime={p.date}>
                    {formatDate(p.date)}
                  </time>
                  <div>
                    <h2 className="text-xl font-bold underline decoration-transparent decoration-2 underline-offset-4 group-hover:decoration-brand">{p.title}</h2>
                    <Text className="mt-1 block text-muted-foreground">{p.excerpt}</Text>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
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
        <article className="max-w-2xl space-y-5 text-lg leading-relaxed">
          {post.content.map((b, i) =>
            typeof b === "string" ? (
              <p key={i}>
                <Text>{b}</Text>
              </p>
            ) : b.h ? (
              <h2 key={i} className="pt-4 font-display text-2xl">
                {b.h}
              </h2>
            ) : (
              <pre key={i} className="overflow-x-auto rounded-xl border bg-muted p-4 text-sm">
                <code>{b.code}</code>
              </pre>
            ),
          )}
        </article>
      </Section>
      <CtaBlock title="Ada pertanyaan soal tulisan ini?" text="Kirim lewat WhatsApp. Kalau Anda punya proyek serupa, ceritakan sekalian." />
    </>
  )
}
