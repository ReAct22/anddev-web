import { Link } from "react-router"
import { toast } from "sonner"
import { Plus, Pencil, Trash2, ExternalLink, Package } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ConfirmDelete, FilterSelect, PageHeader, Pager, SearchInput, TableState, useListParams } from "@/components/admin/kit"
import { StatusBadge } from "@/components/status-badge"
import { useFetch } from "@/hooks/use-fetch"
import { productService } from "@/services"
import { PRODUCT_STATUS, toOptions } from "@/lib/constants"
import { formatRupiah } from "@/lib/format"
import { thumbUrl } from "@/lib/image"

export default function Products() {
  // Urutan sama dengan halaman publik: sort_order kecil tampil duluan
  const [params, set] = useListParams({ sort: "sort_order" })
  const { data, meta, loading, error, reload } = useFetch(() => productService.list(params), [JSON.stringify(params)])

  async function remove(p) {
    await productService.remove(p.id)
    toast.success(`${p.name} dihapus.`)
    reload()
  }

  return (
    <>
      <PageHeader
        title="Produk"
        description="Katalog yang tampil di halaman Produk website. Hanya status Tayang yang terlihat publik."
        actions={
          <>
            <Button asChild variant="outline">
              <a href="/produk" target="_blank" rel="noopener">
                <ExternalLink /> Lihat halaman
              </a>
            </Button>
            <Button asChild>
              <Link to="/admin/products/new">
                <Plus /> Produk baru
              </Link>
            </Button>
          </>
        }
      />
      <Card className="gap-0 py-0">
        <div className="flex flex-wrap gap-2 p-4">
          <SearchInput value={params.search} onChange={(search) => set({ search })} placeholder="Cari nama, slug, ringkasan…" className="w-full sm:w-72" />
          <FilterSelect value={params.status} onChange={(status) => set({ status })} options={toOptions(PRODUCT_STATUS)} />
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-14 pl-4">#</TableHead>
              <TableHead>Produk</TableHead>
              <TableHead className="hidden md:table-cell">Harga</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="pr-4 text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableState loading={loading} error={error} onRetry={reload} empty={!data?.length} cols={5} emptyText="Belum ada produk." />
            {!loading &&
              data?.map((p) => (
                <TableRow key={p.id}>
                  <TableCell className="pl-4 text-muted-foreground tabular-nums">{p.sort_order}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      {p.image_url ? (
                        <img src={thumbUrl(p.image_url)} alt="" className="size-10 rounded-md border object-cover" loading="lazy" />
                      ) : (
                        <div className="grid size-10 place-items-center rounded-md border bg-muted text-muted-foreground">
                          <Package className="size-4" />
                        </div>
                      )}
                      <div className="min-w-0">
                        <Link to={`/admin/products/${p.id}/edit`} className="font-medium hover:underline">
                          {p.name}
                        </Link>
                        <div className="max-w-xs truncate text-xs text-muted-foreground">{p.summary || `/${p.slug}`}</div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="hidden tabular-nums md:table-cell">{p.price > 0 ? formatRupiah(p.price) : <span className="text-muted-foreground">Hubungi kami</span>}</TableCell>
                  <TableCell>
                    <StatusBadge map={PRODUCT_STATUS} value={p.status} />
                  </TableCell>
                  <TableCell className="pr-4 text-right whitespace-nowrap">
                    <Button asChild variant="ghost" size="icon-sm" aria-label={`Ubah ${p.name}`}>
                      <Link to={`/admin/products/${p.id}/edit`}>
                        <Pencil />
                      </Link>
                    </Button>
                    <ConfirmDelete title={`Hapus ${p.name}?`} description="Produk dihapus permanen dan langsung hilang dari website." onConfirm={() => remove(p)}>
                      <Button variant="ghost" size="icon-sm" aria-label={`Hapus ${p.name}`} className="text-destructive">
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
