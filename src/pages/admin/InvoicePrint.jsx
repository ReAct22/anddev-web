import { Link, useParams } from "react-router"
import { Printer, ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Logo } from "@/components/brand"
import { Seo } from "@/components/site/primitives"
import { StatusBadge } from "@/components/status-badge"
import { useFetch } from "@/hooks/use-fetch"
import { clientService, invoiceService, settingService } from "@/services"
import { INVOICE_STATUS } from "@/lib/constants"
import { formatDate, formatRupiah } from "@/lib/format"
import { SITE } from "@/config/site"

/** Versi cetak invoice. Tekan Cetak lalu pilih "Simpan sebagai PDF". */
export default function InvoicePrint() {
  const { id } = useParams()
  const inv = useFetch(() => invoiceService.get(id), [id])
  const settings = useFetch(() => settingService.get(), [])
  const client = useFetch(() => clientService.get(inv.data.client_id), [inv.data?.client_id], { enabled: !!inv.data?.client_id })

  if (inv.loading || settings.loading) return <Skeleton className="mx-auto h-[600px] max-w-3xl rounded-xl" />
  if (inv.error) return <p className="text-destructive">{inv.error.message}</p>
  const i = inv.data
  const s = settings.data ?? {}
  const c = client.data

  return (
    <div className="mx-auto max-w-3xl">
      <Seo title={`${i.number} · Admin`} noindex />
      <div className="mb-4 flex justify-between print:hidden">
        <Button asChild variant="ghost">
          <Link to="/admin/invoices">
            <ArrowLeft /> Kembali
          </Link>
        </Button>
        <Button onClick={() => window.print()}>
          <Printer /> Cetak / PDF
        </Button>
      </div>
      <article className="rounded-xl border bg-white p-8 text-sm text-neutral-900 shadow-sm print:border-0 print:shadow-none md:p-12">
        <header className="flex flex-wrap items-start justify-between gap-6">
          <div>
            <Logo />
            <p className="mt-3 text-neutral-500">
              {s.profile?.name || SITE.owner}
              <br />
              {s.business?.email || SITE.email}
              <br />
              {s.business?.whatsapp || SITE.wa}
            </p>
          </div>
          <div className="text-right">
            <h1 className="font-heading text-3xl font-bold">INVOICE</h1>
            <p className="mt-1 font-medium">{i.number}</p>
            <div className="mt-2 print:hidden">
              <StatusBadge map={INVOICE_STATUS} value={i.status} />
            </div>
          </div>
        </header>
        <section className="mt-10 grid grid-cols-2 gap-6">
          <div>
            <p className="text-xs tracking-wide text-neutral-500 uppercase">Ditagihkan kepada</p>
            <p className="mt-1 font-medium">{c?.name ?? i.client?.name}</p>
            {c?.company && <p>{c.company}</p>}
            {c?.email && <p className="text-neutral-500">{c.email}</p>}
          </div>
          <dl className="grid grid-cols-2 gap-1 text-right">
            <dt className="text-neutral-500">Tanggal</dt>
            <dd>{formatDate(i.issue_date)}</dd>
            <dt className="text-neutral-500">Jatuh tempo</dt>
            <dd>{formatDate(i.due_date)}</dd>
          </dl>
        </section>
        <table className="mt-10 w-full">
          <thead>
            <tr className="border-b text-left text-xs text-neutral-500 uppercase">
              <th className="py-2">Deskripsi</th>
              <th className="py-2 text-right">Qty</th>
              <th className="py-2 text-right">Harga</th>
              <th className="py-2 text-right">Jumlah</th>
            </tr>
          </thead>
          <tbody>
            {i.items.map((it, k) => (
              <tr key={k} className="border-b">
                <td className="py-3">{it.description}</td>
                <td className="py-3 text-right">{it.qty}</td>
                <td className="py-3 text-right">{formatRupiah(it.price)}</td>
                <td className="py-3 text-right">{formatRupiah(it.qty * it.price)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td colSpan={3} className="pt-4 text-right font-medium">
                Total
              </td>
              <td className="pt-4 text-right font-heading text-lg font-bold">{formatRupiah(i.total)}</td>
            </tr>
          </tfoot>
        </table>
        <footer className="mt-12 grid gap-4 text-neutral-600">
          {s.invoice?.bank_account ? (
            <p>
              Pembayaran ke <strong>{s.invoice.bank_name}</strong> {s.invoice.bank_account} a.n. {s.invoice.bank_holder}
            </p>
          ) : (
            <p className="todo print:hidden">Isi rekening bank di Pengaturan → Invoice.</p>
          )}
          {i.notes && <p className="whitespace-pre-wrap">{i.notes}</p>}
          <p>Terima kasih atas kepercayaan Anda.</p>
        </footer>
      </article>
    </div>
  )
}
