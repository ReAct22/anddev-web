import { Link } from "react-router"
import { toast } from "sonner"
import { Plus, Pencil, Trash2, ExternalLink, ImageIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ConfirmDelete, FilterSelect, PageHeader, Pager, SearchInput, TableState, useListParams } from "@/components/admin/kit"
import { StatusBadge } from "@/components/status-badge"
import { useFetch } from "@/hooks/use-fetch"
import { portfolioService } from "@/services"
import { PRODUCT_STATUS, toOptions } from "@/lib/constants"
import { thumbUrl } from "@/lib/image"

export default function Portfolios() {
  // Urutan sama dengan halaman publik /proyek: sort_order kecil tampil duluan
  const [params, set] = useListParams({ sort: "sort_order" })
  const { data, meta, loading, error, reload } = useFetch(() => portfolioService.list(params), [JSON.stringify(params)])

  async function remove(p) {
    await portfolioService.remove(p.id)
    toast.success(`${p.title} dihapus.`)
    reload()
  }

  return (
    <>
      <PageHeader
        title="Portofolio"
        description="Studi kasus di halaman Proyek dan Beranda. Terpisah dari proyek klien; hanya status Tayang yang terlihat publik."
        actions={
          <>
            <Button asChild variant="outline">
              <a href="/proyek" target="_blank" rel="noopener">
                <ExternalLink /> Lihat halaman
              </a>
            </Button>
            <Button asChild>
              <Link to="/admin/portfolios/new">
                <Plus /> Studi kasus baru
              </Link>
            </Button>
          </>
        }
      />
      <Card className="gap-0 py-0">
        <div className="flex flex-wrap gap-2 p-4">
          <SearchInput value={params.search} onChange={(search) => set({ search })} placeholder="Cari judul, slug, tipe…" className="w-full sm:w-72" />
          <FilterSelect value={params.status} onChange={(status) => set({ status })} options={toOptions(PRODUCT_STATUS)} />
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-14 pl-4">#</TableHead>
              <TableHead>Studi kasus</TableHead>
              <TableHead className="hidden lg:table-cell">Tag</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="pr-4 text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableState loading={loading} error={error} onRetry={reload} empty={!data?.length} cols={5} emptyText="Belum ada studi kasus." />
            {!loading &&
              data?.map((p) => (
                <TableRow key={p.id}>
                  <TableCell className="pl-4 text-muted-foreground tabular-nums">{p.sort_order}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      {p.image_url ? (
                        <img src={thumbUrl(p.image_url)} alt="" className="h-10 w-16 rounded-md border object-cover" loading="lazy" />
                      ) : (
                        <div className="grid h-10 w-16 place-items-center rounded-md border bg-muted text-muted-foreground">
                          <ImageIcon className="size-4" />
                        </div>
                      )}
                      <div className="min-w-0">
                        <Link to={`/admin/portfolios/${p.id}/edit`} className="font-medium hover:underline">
                          {p.title}
                        </Link>
                        <div className="max-w-xs truncate text-xs text-muted-foreground">
                          /proyek/{p.slug}
                          {p.type && ` · ${p.type}`}
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="hidden lg:table-cell">
                    <div className="flex max-w-xs flex-wrap gap-1">
                      {p.tags.map((t) => (
                        <Badge key={t} variant="secondary">
                          {t}
                        </Badge>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell>
                    <StatusBadge map={PRODUCT_STATUS} value={p.status} />
                  </TableCell>
                  <TableCell className="pr-4 text-right whitespace-nowrap">
                    {p.status === "published" && (
                      <Button asChild variant="ghost" size="icon-sm" aria-label={`Buka ${p.title} di website`}>
                        <a href={`/proyek/${p.slug}`} target="_blank" rel="noopener">
                          <ExternalLink />
                        </a>
                      </Button>
                    )}
                    <Button asChild variant="ghost" size="icon-sm" aria-label={`Ubah ${p.title}`}>
                      <Link to={`/admin/portfolios/${p.id}/edit`}>
                        <Pencil />
                      </Link>
                    </Button>
                    <ConfirmDelete title={`Hapus ${p.title}?`} description="Studi kasus dihapus permanen dan langsung hilang dari website." onConfirm={() => remove(p)}>
                      <Button variant="ghost" size="icon-sm" aria-label={`Hapus ${p.title}`} className="text-destructive">
                        <Trash2 />
                      </Button>
                    </ConfirmDelete>
                  </TableCell>
                </TableRow>
              ))}
          </TableBody>
        </Table>
        <Pager meta={meta} onPage={(page) => set({ page })} />
      </Card>
    </>
  )
}
