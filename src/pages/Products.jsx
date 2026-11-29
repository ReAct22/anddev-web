import { Link } from "react-router"
import { ExternalLink } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { PageHero, Section, Seo, Stagger, StaggerItem, Text } from "@/components/site/primitives"
import { CheckList, CtaBlock } from "@/components/site/blocks"
import { WaButton } from "@/components/site/chrome"
import { PRODUCTS, getProject } from "@/data/content"

export default function Products() {
  return (
    <>
      <Seo path="/produk" />
      <PageHero crumbs={[{ label: "Produk" }]} title="Sistem siap pakai, bisa langsung dicoba.">
        Tidak perlu membangun dari nol. Pakai sistem yang sudah teruji, lalu sesuaikan dengan kebutuhan Anda.
      </PageHero>
      <Section className="pt-4 md:pt-6">
        <Stagger className="grid gap-6 lg:grid-cols-2">
          {PRODUCTS.map((p) => (
            <StaggerItem key={p.slug}>
              <Card className="h-full">
                <CardContent className="flex h-full flex-col gap-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="font-heading text-2xl font-bold">{p.name}</h2>
                      <p className="mt-1 text-muted-foreground">{p.tagline}</p>
                    </div>
                    <Badge variant="secondary">
                      <Text>{p.status}</Text>
                    </Badge>
                  </div>
                  <CheckList items={p.features} />
                  <div className="rounded-lg bg-muted/60 p-4 text-sm">
                    <span className="text-muted-foreground">Harga: </span>
                    <Text className="font-medium">{p.pricing}</Text>
                  </div>
                  <div className="mt-auto flex flex-wrap gap-3">
                    {p.demoUrl ? (
                      <Button asChild>
                        <a href={p.demoUrl} target="_blank" rel="noopener noreferrer">
                          Coba demo <ExternalLink />
                        </a>
                      </Button>
                    ) : (
                      <Button disabled variant="secondary" title="Demo belum tersedia">
                        Demo segera hadir
                      </Button>
                    )}
                    <WaButton size="default" text={`Halo Andrean, saya tertarik dengan ${p.name}.`}>
                      Tanya {p.name}
                    </WaButton>
                    {getProject(p.slug) && (
                      <Button asChild variant="ghost">
                        <Link to={`/proyek/${p.slug}`}>Studi kasus</Link>
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            </StaggerItem>
          ))}
        </Stagger>
      </Section>
      <CtaBlock title="Butuh versi yang disesuaikan?" text="Produk bisa dikustomisasi atau diintegrasikan dengan sistem Anda yang sudah ada." />
    </>
  )
}
