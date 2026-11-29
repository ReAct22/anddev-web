import { Link } from "react-router"
import { toast } from "sonner"
import { Plus, Pencil, Trash2, ExternalLink, Eye, EyeOff } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { ConfirmDelete, FilterSelect, PageHeader, Pager, SearchInput, TableState, useListParams } from "@/components/admin/kit"
import { StatusBadge } from "@/components/status-badge"
import { useFetch } from "@/hooks/use-fetch"
import { projectService } from "@/services"
import { PROJECT_STATUS, toOptions } from "@/lib/constants"
import { formatDate } from "@/lib/format"

export default function Projects() {
  const [params, set] = useListParams()
  const { data, meta, loading, error, reload } = useFetch(() => projectService.list(params), [JSON.stringify(params)])

  async function remove(p) {
    await projectService.remove(p.id)
    toast.success("Proyek dihapus.")
    reload()
  }

  return (
    <>
      <PageHeader
        title="Proyek"
        description="Proyek klien beserta progres dan tautannya."
        actions={
          <Button asChild>
            <Link to="/admin/projects/new">
              <Plus /> Proyek baru
            </Link>
          </Button>
        }
      />
      <Card className="gap-0 py-0">
        <div className="flex flex-wrap gap-2 p-4">
          <SearchInput value={params.search} onChange={(search) => set({ search })} placeholder="Cari judul proyek…" className="w-full sm:w-72" />
          <FilterSelect value={params.status} onChange={(status) => set({ status })} options={toOptions(PROJECT_STATUS)} />
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="pl-4">Proyek</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="hidden w-40 md:table-cell">Progres</TableHead>
              <TableHead className="hidden lg:table-cell">URL proyek</TableHead>
              <TableHead className="hidden md:table-cell">Tenggat</TableHead>
              <TableHead className="pr-4 text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableState loading={loading} error={error} onRetry={reload} empty={!data?.length} cols={6} emptyText="Belum ada proyek." />
            {!loading &&
              data?.map((p) => (
                <TableRow key={p.id}>
                  <TableCell className="pl-4">
                    <Link to={`/admin/projects/${p.id}`} className="font-medium hover:underline">
                      {p.title}
                    </Link>
                    <div className="text-xs text-muted-foreground">{p.client?.name ?? "Tanpa klien"}</div>
                  </TableCell>
                  <TableCell>
                    <StatusBadge map={PROJECT_STATUS} value={p.status} />
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    <div className="flex items-center gap-2">
                      <Progress value={p.progress} className="h-1.5" aria-label={`Progres ${p.title}`} />
                      <span className="w-9 text-right text-xs tabular-nums">{p.progress}%</span>
                    </div>
                  </TableCell>
                  <TableCell className="hidden lg:table-cell">
                    {p.url ? (
                      <div className="flex max-w-56 items-center gap-1.5 text-sm">
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <span>{p.url_visible ? <Eye className="size-3.5 text-green-600" /> : <EyeOff className="size-3.5 text-muted-foreground" />}</span>
                          </TooltipTrigger>
                          <TooltipContent>{p.url_visible ? "Terlihat oleh klien" : "Disembunyikan dari klien"}</TooltipContent>
                        </Tooltip>
                        <a href={p.url} target="_blank" rel="noopener noreferrer" className="truncate text-brand hover:underline">
                          {p.url.replace(/^https?:\/\//, "")}
                        </a>
                        <ExternalLink className="size-3 shrink-0 text-muted-foreground" />
                      </div>
                    ) : (
                      <span className="text-muted-foreground">-</span>
                    )}
                  </TableCell>
                  <TableCell className="hidden text-muted-foreground md:table-cell">{formatDate(p.due_date)}</TableCell>
                  <TableCell className="pr-4 text-right whitespace-nowrap">
                    <Button asChild variant="ghost" size="icon-sm" aria-label={`Ubah ${p.title}`}>
                      <Link to={`/admin/projects/${p.id}/edit`}>
                        <Pencil />
                      </Link>
                    </Button>
                    <ConfirmDelete title={`Hapus proyek "${p.title}"?`} description="Proyek dihapus dari daftar dan tautan portal klien langsung tidak bisa dibuka." onConfirm={() => remove(p)}>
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
