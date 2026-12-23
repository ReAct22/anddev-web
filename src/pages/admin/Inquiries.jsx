import { useState } from "react"
import { useNavigate } from "react-router"
import { toast } from "sonner"
import { MoreHorizontal, UserPlus, Trash2, Eye } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { ConfirmDelete, attempt, FilterSelect, PageHeader, Pager, SearchInput, TableState, useListParams } from "@/components/admin/kit"
import { StatusBadge } from "@/components/status-badge"
import { useFetch } from "@/hooks/use-fetch"
import { inquiryService } from "@/services"
import { INQUIRY_STATUS, toOptions } from "@/lib/constants"
import { useAuth } from "@/lib/auth"
import { serviceLabel } from "@/data/services"
import { formatDate, timeAgo } from "@/lib/format"

export default function Inquiries() {
  const { can } = useAuth()
  const [params, set] = useListParams()
  const { data, meta, loading, error, reload } = useFetch(() => inquiryService.list(params), [JSON.stringify(params)])
  const [view, setView] = useState(null)
  const navigate = useNavigate()

  const [busy, setBusy] = useState(false)

  async function setStatus(q, status) {
    const res = await attempt(() => inquiryService.update(q.id, { status }), `Status diubah ke "${INQUIRY_STATUS[status].label}".`)
    if (res) reload()
  }
  async function convert(q) {
    if (busy) return
    setBusy(true)
    try {
      await inquiryService.convert(q.id).then(({ data: client }) => {
        toast.success("Inquiry dijadikan klien.")
        navigate(`/admin/clients/${client.id}/edit`)
      })
    } catch (err) {
      // Mis. sudah pernah dikonversi (422 errors.status): tampilkan pesan lalu segarkan daftar
      toast.error(Object.values(err.errors ?? {})[0]?.[0] || err.message)
      setView(null)
      reload()
    } finally {
      setBusy(false)
    }
  }
  async function remove(q) {
    await inquiryService.remove(q.id)
    toast.success("Inquiry dihapus.")
    reload()
  }

  return (
    <>
      <PageHeader title="Inquiry" description="Permintaan yang masuk dari form kontak website dan landing page." />
      <Card className="gap-0 py-0">
        <div className="flex flex-wrap gap-2 p-4">
          <SearchInput value={params.search} onChange={(search) => set({ search })} placeholder="Cari nama, kontak, pesan…" className="w-full sm:w-72" />
          <FilterSelect value={params.status} onChange={(status) => set({ status })} options={toOptions(INQUIRY_STATUS)} />
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="pl-4">Pengirim</TableHead>
              <TableHead>Layanan</TableHead>
              <TableHead className="hidden lg:table-cell">Pesan</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="hidden md:table-cell">Masuk</TableHead>
              <TableHead className="w-10 pr-4" />
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableState loading={loading} error={error} onRetry={reload} empty={!data?.length} cols={6} emptyText="Belum ada inquiry." />
            {!loading &&
              data?.map((q) => (
                <TableRow key={q.id}>
                  <TableCell className="pl-4">
                    <button className="text-left font-medium hover:underline" onClick={() => setView(q)}>
                      {q.name}
                    </button>
                    <div className="text-xs text-muted-foreground">{q.contact}</div>
                  </TableCell>
                  <TableCell>
                    {serviceLabel(q.service)}
                    {q.package && <div className="text-xs text-muted-foreground">Paket {q.package}</div>}
                    {q.landing_page && <div className="text-xs text-muted-foreground">Halaman {q.landing_page.name}</div>}
                  </TableCell>
                  <TableCell className="hidden max-w-xs truncate text-muted-foreground lg:table-cell">{q.message}</TableCell>
                  <TableCell>
                    <StatusBadge map={INQUIRY_STATUS} value={q.status} />
                  </TableCell>
                  <TableCell className="hidden text-muted-foreground md:table-cell" title={formatDate(q.created_at)}>
                    {timeAgo(q.created_at)}
                  </TableCell>
                  <TableCell className="pr-4">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon-sm" aria-label={`Aksi untuk ${q.name}`}>
                          <MoreHorizontal />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => setView(q)}>
                          <Eye /> Lihat
                        </DropdownMenuItem>
                        {q.client_id && can("clients") && (
                          <DropdownMenuItem onClick={() => navigate(`/admin/clients/${q.client_id}/edit`)}>
                            <UserPlus /> Lihat klien
                          </DropdownMenuItem>
                        )}
                        {q.status !== "converted" && can("clients") && (
                          <DropdownMenuItem onClick={() => convert(q)}>
                            <UserPlus /> Jadikan klien
                          </DropdownMenuItem>
                        )}
                        {/* Inquiry yang sudah jadi klien tidak bisa diubah statusnya (API membalas 422) */}
                        {q.status !== "converted" && (
                          <>
                            <DropdownMenuSeparator />
                            <DropdownMenuLabel className="text-xs">Ubah status</DropdownMenuLabel>
                            {Object.entries(INQUIRY_STATUS)
                              .filter(([k]) => k !== q.status && k !== "converted")
                              .map(([k, v]) => (
                                <DropdownMenuItem key={k} onClick={() => setStatus(q, k)}>
                                  {v.label}
                                </DropdownMenuItem>
                              ))}
                          </>
                        )}
                        <DropdownMenuSeparator />
                        <ConfirmDelete title={`Hapus inquiry dari ${q.name}?`} onConfirm={() => remove(q)}>
                          <DropdownMenuItem variant="destructive" onSelect={(e) => e.preventDefault()}>
                            <Trash2 /> Hapus
                          </DropdownMenuItem>
                        </ConfirmDelete>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
          </TableBody>
        </Table>
        <Pager meta={meta} onPage={(page) => set({ page })} />
      </Card>

      <Dialog open={!!view} onOpenChange={(o) => !o && setView(null)}>
        <DialogContent>
          {view && (
            <>
              <DialogHeader>
                <DialogTitle>{view.name}</DialogTitle>
                <DialogDescription>
                  {view.contact} · {formatDate(view.created_at)}
                </DialogDescription>
              </DialogHeader>
              <dl className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <dt className="text-muted-foreground">Layanan</dt>
                  <dd>{serviceLabel(view.service)}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Paket</dt>
                  <dd>{view.package || "-"}</dd>
                </div>
                {view.landing_page && (
                  <div className="col-span-2">
                    <dt className="text-muted-foreground">Dari landing page</dt>
                    <dd>{view.landing_page.name}</dd>
                  </div>
                )}
              </dl>
              <p className="rounded-lg bg-muted p-3 text-sm whitespace-pre-wrap">{view.message}</p>
              {view.status !== "converted" && can("clients") && (
                <Button onClick={() => convert(view)} disabled={busy}>
                  <UserPlus /> Jadikan klien
                </Button>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
