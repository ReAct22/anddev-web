import { Link } from "react-router"
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts"
import { Inbox, FolderKanban, CircleCheck, Users, Receipt, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { Skeleton } from "@/components/ui/skeleton"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { PageHeader, TableState } from "@/components/admin/kit"
import { StatusBadge } from "@/components/status-badge"
import { useFetch } from "@/hooks/use-fetch"
import { dashboardService } from "@/services"
import { INQUIRY_STATUS } from "@/lib/constants"
import { useAuth } from "@/lib/auth"
import { serviceLabel } from "@/data/services"
import { formatDate, formatMonth } from "@/lib/format"

const MODUL_DASHBOARD = ["inquiries", "projects", "clients", "invoices"]
const chartConfig = { inquiries: { label: "Inquiry", color: "var(--chart-1)" } }

function Stat({ icon: Icon, label, value, to, loading }) {
  return (
    <Card size="sm">
      <CardContent className="flex items-center gap-4">
        <div className="grid size-10 place-items-center rounded-lg bg-brand/10 text-brand">
          <Icon className="size-5" />
        </div>
        <div className="flex-1">
          <p className="text-xs text-muted-foreground">{label}</p>
          {loading ? <Skeleton className="mt-1 h-7 w-12" /> : <p className="font-heading text-2xl font-bold tabular-nums">{value}</p>}
        </div>
        {to && (
          <Link to={to} className="text-xs text-muted-foreground hover:text-foreground">
            Lihat
          </Link>
        )}
      </CardContent>
    </Card>
  )
}

export default function Dashboard() {
  const { user, can } = useAuth()
  const { data, loading, error, reload } = useFetch(() => dashboardService.stats(), [])

  return (
    <>
      <PageHeader
        title="Dashboard"
        description="Ringkasan aktivitas bisnis AndDev."
        actions={
          <>
            {can("clients") && (
              <Button asChild variant="outline">
                <Link to="/admin/clients/new">
                  <Plus /> Klien
                </Link>
              </Button>
            )}
            {can("projects") && (
              <Button asChild>
                <Link to="/admin/projects/new">
                  <Plus /> Proyek baru
                </Link>
              </Button>
            )}
          </>
        }
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {can("inquiries") && <Stat icon={Inbox} label="Inquiry baru" value={data?.inquiries_new} to="/admin/inquiries" loading={loading} />}
        {can("projects") && <Stat icon={FolderKanban} label="Proyek berjalan" value={data?.projects_active} to="/admin/projects" loading={loading} />}
        {can("projects") && <Stat icon={CircleCheck} label="Proyek selesai" value={data?.projects_completed} loading={loading} />}
        {can("clients") && <Stat icon={Users} label="Total klien" value={data?.clients_total} to="/admin/clients" loading={loading} />}
        {can("invoices") && <Stat icon={Receipt} label="Invoice belum lunas" value={data?.invoices_unpaid} to="/admin/invoices" loading={loading} />}
      </div>

      {can("inquiries") && <InquiryMasuk data={data} loading={loading} error={error} reload={reload} />}
      {!MODUL_DASHBOARD.some(can) && (
        <Card>
          <CardContent className="py-8 text-center text-sm text-muted-foreground">Halo, {user.name}. Pilih bagian yang ingin dibuka dari menu.</CardContent>
        </Card>
      )}
    </>
  )
}

function InquiryMasuk({ data, loading, error, reload }) {
  const chartData = (data?.inquiries_per_month ?? []).map((m) => ({ ...m, label: formatMonth(m.month) }))
  return (
    <div className="mt-4 grid gap-4 xl:grid-cols-[1.2fr_1fr]">
      <Card>
        <CardHeader>
          <CardTitle>Inquiry masuk</CardTitle>
          <CardDescription>Jumlah permintaan per bulan (6 bulan terakhir)</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <Skeleton className="h-64 w-full" />
          ) : (
            <ChartContainer config={chartConfig} className="h-64 w-full">
              <BarChart data={chartData} accessibilityLayer>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="label" tickLine={false} axisLine={false} />
                <YAxis allowDecimals={false} tickLine={false} axisLine={false} width={28} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="inquiries" fill="var(--color-inquiries)" radius={6} />
              </BarChart>
            </ChartContainer>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Inquiry terbaru</CardTitle>
          <CardDescription>Lima permintaan terakhir dari form kontak</CardDescription>
          <CardAction>
            <Button asChild variant="ghost" size="sm">
              <Link to="/admin/inquiries">Lihat semua</Link>
            </Button>
          </CardAction>
        </CardHeader>
        <CardContent className="px-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-4">Nama</TableHead>
                <TableHead className="hidden 2xl:table-cell">Layanan</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="pr-4 text-right">Tanggal</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableState loading={loading} error={error} onRetry={reload} empty={!data?.recent_inquiries?.length} cols={4} />
              {!loading &&
                data?.recent_inquiries?.map((q) => (
                  <TableRow key={q.id}>
                    <TableCell className="pl-4">
                      <div className="font-medium">{q.name}</div>
                      <div className="text-xs text-muted-foreground">{q.contact}</div>
                      <div className="text-xs text-muted-foreground 2xl:hidden">{serviceLabel(q.service)}</div>
                    </TableCell>
                    <TableCell className="hidden 2xl:table-cell">{serviceLabel(q.service)}</TableCell>
                    <TableCell>
                      <StatusBadge map={INQUIRY_STATUS} value={q.status} />
                    </TableCell>
                    <TableCell className="pr-4 text-right text-muted-foreground">{formatDate(q.created_at)}</TableCell>
                  </TableRow>
                ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
