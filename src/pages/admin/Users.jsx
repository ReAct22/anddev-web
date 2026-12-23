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
import { userService } from "@/services"
import { useAuth } from "@/lib/auth"
import { MODULES } from "@/lib/admin-menu"
import { ACCOUNT_STATUS, ROLES, toOptions } from "@/lib/constants"
import { formatDate, initials, timeAgo } from "@/lib/format"

function ringkasAkses(u) {
  if (u.role === "admin") return "Semua bagian"
  if (!u.permissions.length) return "Dashboard saja"
  return MODULES.filter((m) => u.permissions.includes(m.module))
    .map((m) => m.label)
    .join(", ")
}

export default function Users() {
  const { user } = useAuth()
  const [params, set] = useListParams({ role: "" })
  const { data, meta, loading, error, reload } = useFetch(() => userService.list(params), [JSON.stringify(params)])

  async function remove(u) {
    await userService.remove(u.id)
    toast.success(`Akun ${u.name} dihapus.`)
    reload()
  }

  return (
    <>
      <PageHeader
        title="Akun & Akses"
        description="Siapa saja yang bisa masuk ke panel ini dan bagian mana yang bisa mereka buka."
        actions={
          <Button asChild>
            <Link to="/admin/users/new">
              <Plus /> Tambah akun
            </Link>
          </Button>
        }
      />
      <Card className="gap-0 py-0">
        <div className="flex flex-wrap gap-2 p-4">
          <SearchInput value={params.search} onChange={(search) => set({ search })} placeholder="Cari nama atau email…" className="w-full sm:w-72" />
          <FilterSelect value={params.role} onChange={(role) => set({ role })} options={toOptions(ROLES)} allLabel="Semua peran" />
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="pl-4">Akun</TableHead>
              <TableHead>Peran</TableHead>
              <TableHead className="hidden lg:table-cell">Akses</TableHead>
              <TableHead className="hidden sm:table-cell">Status</TableHead>
              <TableHead className="hidden md:table-cell">Terakhir masuk</TableHead>
              <TableHead className="pr-4 text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableState loading={loading} error={error} onRetry={reload} empty={!data?.length} cols={6} emptyText="Tidak ada akun yang cocok." />
            {!loading &&
              data?.map((u) => {
                const sendiri = u.id === user.id
                const tujuan = sendiri ? "/admin/account" : `/admin/users/${u.id}/edit`
                return (
                  <TableRow key={u.id}>
                    <TableCell className="pl-4">
                      <div className="flex items-center gap-3">
                        <Avatar className="size-8">
                          <AvatarFallback>{initials(u.name)}</AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                          <Link to={tujuan} className="font-medium hover:underline">
                            {u.name}
                          </Link>
                          {sendiri && <span className="text-muted-foreground"> (Anda)</span>}
                          <div className="text-xs break-all whitespace-normal text-muted-foreground">{u.email}</div>
                          {!u.is_active && <StatusBadge map={ACCOUNT_STATUS} value="inactive" className="mt-1 sm:hidden" />}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <StatusBadge map={ROLES} value={u.role} />
                    </TableCell>
                    <TableCell className="hidden max-w-xs truncate text-muted-foreground lg:table-cell" title={ringkasAkses(u)}>
                      {ringkasAkses(u)}
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">
                      <StatusBadge map={ACCOUNT_STATUS} value={u.is_active ? "active" : "inactive"} />
                    </TableCell>
                    <TableCell className="hidden text-muted-foreground md:table-cell" title={u.last_login_at ? formatDate(u.last_login_at) : undefined}>
                      {u.last_login_at ? timeAgo(u.last_login_at) : "Belum pernah"}
                    </TableCell>
                    <TableCell className="pr-4 text-right whitespace-nowrap">
                      <Button asChild variant="ghost" size="icon-sm" aria-label={`Ubah ${u.name}`}>
                        <Link to={tujuan}>
                          <Pencil />
                        </Link>
                      </Button>
                      {!sendiri && (
                        <ConfirmDelete
                          title={`Hapus akun ${u.name}?`}
                          description="Orang ini langsung keluar dan tidak bisa masuk lagi. Data yang pernah dibuatnya tetap ada."
                          onConfirm={() => remove(u)}
                        >
                          <Button variant="ghost" size="icon-sm" aria-label={`Hapus ${u.name}`} className="text-destructive">
                            <Trash2 />
                          </Button>
                        </ConfirmDelete>
                      )}
                    </TableCell>
                  </TableRow>
                )
              })}
          </TableBody>
        </Table>
        <Pager meta={meta} onPage={(page) => set({ page })} />
      </Card>
    </>
  )
}
