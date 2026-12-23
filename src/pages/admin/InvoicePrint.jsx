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
      {/* .light: kertas invoice selalu putih, jadi warnanya tidak ikut mode gelap */}
      <article data-print-paper className="light rounded-xl border bg-white p-5 text-sm text-neutral-900 shadow-sm sm:p-8 md:p-12 print:rounded-none print:border-0 print:p-0 print:shadow-none">
        <header className="flex flex-wrap items-start justify-between gap-6">
          <div>
            <Logo />
            <p className="mt-3 text-neutral-500">
              {/* Bukan nama akun yang sedang masuk: invoice yang dicetak staf tetap atas nama pemilik */}
              {SITE.owner}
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
        <section className="mt-10 grid gap-6 sm:grid-cols-2">
          <div>
            <p className="text-xs tracking-wide text-neutral-500 uppercase">Ditagihkan kepada</p>
            <p className="mt-1 font-medium">{c?.name ?? i.client?.name}</p>
            {c?.company && <p>{c.company}</p>}
            {c?.email && <p className="text-neutral-500">{c.email}</p>}
          </div>
          <dl className="grid grid-cols-2 gap-1 sm:text-right">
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
              <th className="hidden py-2 pl-3 text-right sm:table-cell print:table-cell">Qty</th>
              <th className="hidden py-2 pl-3 text-right sm:table-cell print:table-cell">Harga</th>
              <th className="py-2 pl-3 text-right">Jumlah</th>
            </tr>
          </thead>
          <tbody>
            {i.items.map((it, k) => (
              <tr key={k} className="border-b">
                <td className="py-3">
                  {it.description}
                  {/* Di HP kolom Qty dan Harga dipindah ke bawah deskripsi agar tabel muat */}
                  <span className="block text-neutral-500 sm:hidden print:hidden">
                    {it.qty} x {formatRupiah(it.price)}
                  </span>
                </td>
                <td className="hidden py-3 pl-3 text-right sm:table-cell print:table-cell">{it.qty}</td>
                <td className="hidden py-3 pl-3 text-right sm:table-cell print:table-cell">{formatRupiah(it.price)}</td>
                <td className="py-3 pl-3 text-right whitespace-nowrap">{formatRupiah(it.qty * it.price)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td className="hidden sm:table-cell print:table-cell" />
              <td className="hidden sm:table-cell print:table-cell" />
              <td className="pt-4 text-right font-medium">Total</td>
              <td className="pt-4 pl-3 text-right whitespace-nowrap font-heading text-lg font-bold">{formatRupiah(i.total)}</td>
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
