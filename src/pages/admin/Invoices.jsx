import { Link } from "react-router"
import { toast } from "sonner"
import { Plus, Pencil, Trash2, Printer } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ConfirmDelete, FilterSelect, PageHeader, Pager, SearchInput, TableState, useListParams } from "@/components/admin/kit"
import { StatusBadge } from "@/components/status-badge"
import { useFetch } from "@/hooks/use-fetch"
import { invoiceService } from "@/services"
import { INVOICE_STATUS, toOptions } from "@/lib/constants"
import { formatDate, formatRupiah } from "@/lib/format"

export default function Invoices() {
  const [params, set] = useListParams()
  const { data, meta, loading, error, reload } = useFetch(() => invoiceService.list(params), [JSON.stringify(params)])

  return (
    <>
      <PageHeader
        title="Invoice"
        description="Tagihan ke klien. Invoice selain draf ikut tampil di portal klien."
        actions={
          <Button asChild>
            <Link to="/admin/invoices/new">
              <Plus /> Invoice baru
            </Link>
          </Button>
        }
      />
      <Card className="gap-0 py-0">
        <div className="flex flex-wrap gap-2 p-4">
          <SearchInput value={params.search} onChange={(search) => set({ search })} placeholder="Cari nomor invoice…" className="w-full sm:w-72" />
          <FilterSelect value={params.status} onChange={(status) => set({ status })} options={toOptions(INVOICE_STATUS)} />
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="pl-4">Nomor</TableHead>
              <TableHead>Klien</TableHead>
              <TableHead className="hidden md:table-cell">Jatuh tempo</TableHead>
              <TableHead className="text-right">Total</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="pr-4 text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableState loading={loading} error={error} onRetry={reload} empty={!data?.length} cols={6} emptyText="Belum ada invoice." />
            {!loading &&
              data?.map((inv) => (
                <TableRow key={inv.id}>
                  <TableCell className="pl-4 font-medium">
                    <Link to={`/admin/invoices/${inv.id}/edit`} className="hover:underline">
                      {inv.number}
                    </Link>
                  </TableCell>
                  <TableCell>{inv.client?.name ?? "-"}</TableCell>
                  <TableCell className="hidden text-muted-foreground md:table-cell">{formatDate(inv.due_date)}</TableCell>
                  <TableCell className="text-right tabular-nums">{formatRupiah(inv.total)}</TableCell>
                  <TableCell>
                    <StatusBadge map={INVOICE_STATUS} value={inv.status} />
                  </TableCell>
                  <TableCell className="pr-4 text-right whitespace-nowrap">
                    <Button asChild variant="ghost" size="icon-sm" aria-label={`Cetak ${inv.number}`}>
                      <Link to={`/admin/invoices/${inv.id}/print`}>
                        <Printer />
                      </Link>
                    </Button>
                    <Button asChild variant="ghost" size="icon-sm" aria-label={`Ubah ${inv.number}`}>
                      <Link to={`/admin/invoices/${inv.id}/edit`}>
                        <Pencil />
                      </Link>
                    </Button>
                    <ConfirmDelete
                      title={`Hapus ${inv.number}?`}
                      onConfirm={async () => {
                        await invoiceService.remove(inv.id)
                        toast.success("Invoice dihapus.")
                        reload()
                      }}
                    >
                      <Button variant="ghost" size="icon-sm" aria-label={`Hapus ${inv.number}`} className="text-destructive">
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
