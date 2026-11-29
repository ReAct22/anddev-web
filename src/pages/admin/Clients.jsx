import { Link } from "react-router"
import { toast } from "sonner"
import { Plus, Pencil, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ConfirmDelete, FilterSelect, PageHeader, Pager, SearchInput, TableState, useListParams } from "@/components/admin/kit"
import { StatusBadge } from "@/components/status-badge"
import { useFetch } from "@/hooks/use-fetch"
import { clientService } from "@/services"
import { CLIENT_STATUS, toOptions } from "@/lib/constants"
import { serviceLabel } from "@/data/services"
import { formatDate, initials } from "@/lib/format"

export default function Clients() {
  const [params, set] = useListParams()
  const { data, meta, loading, error, reload } = useFetch(() => clientService.list(params), [JSON.stringify(params)])

  async function remove(c) {
    await clientService.remove(c.id)
    toast.success(`${c.name} dihapus.`)
    reload()
  }

  return (
    <>
      <PageHeader
        title="Klien"
        description="Semua klien dan prospek."
        actions={
          <Button asChild>
            <Link to="/admin/clients/new">
              <Plus /> Tambah klien
            </Link>
          </Button>
        }
      />
      <Card className="gap-0 py-0">
        <div className="flex flex-wrap gap-2 p-4">
          <SearchInput value={params.search} onChange={(search) => set({ search })} placeholder="Cari nama, perusahaan, email…" className="w-full sm:w-72" />
          <FilterSelect value={params.status} onChange={(status) => set({ status })} options={toOptions(CLIENT_STATUS)} />
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="pl-4">Klien</TableHead>
              <TableHead className="hidden md:table-cell">Kontak</TableHead>
              <TableHead className="hidden lg:table-cell">Layanan</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="hidden md:table-cell">Ditambahkan</TableHead>
              <TableHead className="pr-4 text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableState loading={loading} error={error} onRetry={reload} empty={!data?.length} cols={6} emptyText="Belum ada klien yang cocok." />
            {!loading &&
              data?.map((c) => (
                <TableRow key={c.id}>
                  <TableCell className="pl-4">
                    <div className="flex items-center gap-3">
                      <Avatar className="size-8">
                        <AvatarFallback>{initials(c.name)}</AvatarFallback>
                      </Avatar>
                      <div>
                        <Link to={`/admin/clients/${c.id}/edit`} className="font-medium hover:underline">
                          {c.name}
                        </Link>
                        {c.company && c.company !== c.name && <div className="text-xs text-muted-foreground">{c.company}</div>}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="hidden text-sm md:table-cell">
                    <div>{c.phone || "-"}</div>
                    <div className="text-xs text-muted-foreground">{c.email}</div>
                  </TableCell>
                  <TableCell className="hidden lg:table-cell">{serviceLabel(c.service)}</TableCell>
                  <TableCell>
                    <StatusBadge map={CLIENT_STATUS} value={c.status} />
                  </TableCell>
                  <TableCell className="hidden text-muted-foreground md:table-cell">{formatDate(c.created_at)}</TableCell>
                  <TableCell className="pr-4 text-right">
                    <Button asChild variant="ghost" size="icon-sm" aria-label={`Ubah ${c.name}`}>
                      <Link to={`/admin/clients/${c.id}/edit`}>
                        <Pencil />
                      </Link>
                    </Button>
                    <ConfirmDelete title={`Hapus ${c.name}?`} description={'Klien dihapus dari daftar. Proyek dan invoice-nya tetap ada dengan keterangan "Tanpa klien".'} onConfirm={() => remove(c)}>
                      <Button variant="ghost" size="icon-sm" aria-label={`Hapus ${c.name}`} className="text-destructive">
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
