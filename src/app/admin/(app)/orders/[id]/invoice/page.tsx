import { notFound } from "next/navigation";
import { PrintButton } from "@/components/admin/print-button";
import { WEBSITE_TYPES } from "@/config/pricing";
import { SITE } from "@/config/site";
import { formatUsd } from "@/core/money";
import { getOrder } from "@/server/admin-queries";

export const metadata = { title: "Invoice" };

/**
 * Invoice and receipts built ONLY from saved records: the order's line items and its payment rows.
 * Print it or "Save as PDF" from the browser's print dialog (works on phones too, and handles Arabic names).
 */
export default async function InvoicePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const data = await getOrder(id);
  if (!data) notFound();
  const { order, client, items, payments } = data;
  const usd = (c: number) => formatUsd(c);
  const day = (d: Date) =>
    new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: SITE.timeZone }).format(d);
  const paid = payments.filter((p) => p.status === "paid");
  const paidTotal = paid.reduce((n, p) => n + (p.kind === "care" ? 0 : p.amountCents), 0);
  const typeName = WEBSITE_TYPES.find((w) => w.id === order.websiteType)?.name.en ?? order.websiteType;

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-6 flex items-center justify-between gap-4 print:hidden">
        <p className="text-sm text-ink-2">Print, or choose “Save as PDF” in the print dialog.</p>
        <PrintButton />
      </div>
      <article className="rounded-lg border border-line bg-white p-8 text-[#141414] shadow-1 print:border-0 print:p-0 print:shadow-none sm:p-12">
        <header className="flex flex-wrap items-start justify-between gap-6 border-b border-[#e4e1d9] pb-8">
          <div>
            <p className="font-display text-2xl font-light">{SITE.name}</p>
            <p className="text-sm text-[#4d4b46]">{SITE.location.en}</p>
            <p className="text-sm text-[#4d4b46]">{SITE.contact.email}</p>
          </div>
          <div className="text-end">
            <p className="font-display text-xl font-light">Invoice {order.ref}</p>
            <p className="text-sm text-[#4d4b46]">Issued {day(order.createdAt)}</p>
            <p className="text-sm text-[#4d4b46]">Currency: US dollars (USD)</p>
          </div>
        </header>

        <section className="py-6">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#6b6862]">Billed to</p>
          <p className="font-semibold">{client.businessName}</p>
          {client.name ? <p className="text-sm">{client.name}</p> : null}
          {client.email ? <p className="text-sm">{client.email}</p> : null}
        </section>

        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#e4e1d9] text-start text-xs uppercase tracking-wide text-[#6b6862]">
              <th className="py-2 text-start font-semibold">Item</th>
              <th className="py-2 text-end font-semibold">Qty</th>
              <th className="py-2 text-end font-semibold">Unit</th>
              <th className="py-2 text-end font-semibold">Amount</th>
            </tr>
          </thead>
          <tbody>
            {items.map((i) => (
              <tr key={i.id} className="border-b border-[#efede6]">
                <td className="py-2.5">
                  {i.kind === "website" ? typeName : i.name}
                  {i.included ? " (included)" : ""}
                </td>
                <td className="num py-2.5 text-end">{i.quantity}</td>
                <td className="num py-2.5 text-end">{i.included ? "–" : usd(i.unitCents)}</td>
                <td className="num py-2.5 text-end">{usd(i.totalCents)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td colSpan={3} className="pt-4 text-end font-semibold">
                Total
              </td>
              <td className="num pt-4 text-end font-semibold">{usd(order.totalCents)}</td>
            </tr>
            <tr>
              <td colSpan={3} className="pt-1 text-end text-[#4d4b46]">
                Paid
              </td>
              <td className="num pt-1 text-end">{usd(paidTotal)}</td>
            </tr>
            <tr>
              <td colSpan={3} className="pt-1 text-end font-semibold">
                Balance due
              </td>
              <td className="num pt-1 text-end font-semibold">{usd(order.totalCents - paidTotal)}</td>
            </tr>
          </tfoot>
        </table>

        <section className="mt-10">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#6b6862]">
            Payments received
          </p>
          {paid.length === 0 ? (
            <p className="text-sm text-[#4d4b46]">No payments recorded yet.</p>
          ) : (
            <ul className="flex flex-col gap-1 text-sm">
              {paid.map((p) => (
                <li key={p.id} className="flex justify-between gap-4">
                  <span>
                    Receipt: {p.kind === "care" ? `care plan ${p.period?.slice(0, 7) ?? ""}` : p.kind}{" "}
                    payment, {p.paidAt ? day(p.paidAt) : ""}, via PayPal
                    {p.reference ? ` (${p.reference})` : ""}
                  </span>
                  <span className="num">{usd(p.amountCents)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <footer className="mt-12 border-t border-[#e4e1d9] pt-6 text-xs text-[#6b6862]">
          Thank you for your business. Questions about this invoice: {SITE.contact.email}.
        </footer>
      </article>
    </div>
  );
}
