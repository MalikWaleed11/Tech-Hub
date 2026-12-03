import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ClientMessages } from "@/components/site/client-messages";
import { FocusHeader } from "@/components/site/focus-header";
import { DesignApprove, FileList, FileUpload, ReviewForm } from "@/components/status/status-actions";
import { buttonClass } from "@/components/ui/button";
import { Badge } from "@/components/ui/display";
import { CheckIcon, ExternalIcon, LockIcon } from "@/components/ui/icons";
import { CARE_PLAN, WEBSITE_TYPES } from "@/config/pricing";
import { SITE } from "@/config/site";
import { formatUsd } from "@/core/money";
import { type OrderStatus, progressIndex } from "@/core/order-status";
import type { Locale } from "@/i18n/routing";
import { cn } from "@/lib/cn";
import { findOrderIdByStatusToken } from "@/server/orders";
import { getStatusView } from "@/server/status";
import { uploadsEnabled } from "@/server/uploads";

// Private, per-client and always fresh: never cached, never indexed.
export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Order status",
  robots: { index: false, follow: false },
  // The link itself is the key to this page, so never send it to other sites as a referrer.
  referrer: "no-referrer",
};

const STAGES: OrderStatus[] = ["new", "approved", "deposit_paid", "in_progress", "delivered", "paid_in_full"];

export default async function StatusPage({ params }: { params: Promise<{ locale: string; token: string }> }) {
  const { locale, token } = (await params) as { locale: Locale; token: string };
  setRequestLocale(locale);
  const orderId = await findOrderIdByStatusToken(token);
  if (!orderId) notFound();
  const view = await getStatusView(orderId);
  if (!view) notFound();
  const t = await getTranslations("status");
  const { order } = view;
  const usd = (c: number) => formatUsd(c, locale);
  const date = (d: Date) =>
    new Intl.DateTimeFormat(locale === "ar" ? "ar-u-nu-latn" : "en-GB", {
      dateStyle: "medium",
      timeZone: SITE.timeZone,
    }).format(d);
  const current = progressIndex(order.status);
  const closed = order.status === "declined" || order.status === "cancelled";
  const deposit = view.payments.find((p) => p.kind === "deposit" && p.status !== "void");
  const final = view.payments.find((p) => p.kind === "final" && p.status !== "void");
  const typeName = WEBSITE_TYPES.find((w) => w.id === order.websiteType)?.name[locale] ?? order.websiteType;

  return (
    <>
      <FocusHeader />
      <ClientMessages namespaces={["common", "status"]}>
        <main id="main" tabIndex={-1} className="container-page max-w-4xl py-10 outline-none sm:py-14">
          <div className="flex flex-col gap-3">
            <p className="flex items-center gap-2 text-sm text-ink-3">
              <LockIcon size={14} />
              {t("privateNote")}
            </p>
            <h1 className="text-5xl font-light leading-[1.02]">{t("title", { ref: order.ref })}</h1>
            <p className="text-lg text-ink-2">
              {view.clientName ? t("hello", { name: view.clientName }) : t("helloNoName")}
            </p>
            <p className="text-sm text-ink-3">{t("placed", { date: date(order.createdAt) })}</p>
          </div>

          {/* Progress */}
          {!closed ? (
            <>
              {/* Phones: one row of numbered steps, with only the current step named under it. */}
              <ol aria-label={t("progressLabel")} className="mt-10 grid grid-cols-6 gap-y-6">
                {STAGES.map((s, i) => (
                  <li
                    key={s}
                    aria-current={i === current ? "step" : undefined}
                    className="flex flex-col gap-2"
                  >
                    <span className="flex items-center">
                      <span
                        className={cn(
                          "grid size-7 shrink-0 place-items-center rounded-full border font-mono text-[0.6875rem]",
                          i < current && "border-ink bg-ink text-bg",
                          i === current && "border-ink text-ink ring-4 ring-ink/[0.07]",
                          i > current && "border-line-strong text-ink-3",
                        )}
                      >
                        {i < current || (i === current && s === "paid_in_full") ? (
                          <CheckIcon size={14} strokeWidth={3} />
                        ) : (
                          i + 1
                        )}
                      </span>
                      {i < STAGES.length - 1 ? (
                        <span
                          aria-hidden="true"
                          className={cn("h-0.5 flex-1", i < current ? "bg-ink" : "bg-line")}
                        />
                      ) : null}
                    </span>
                    <span
                      className={cn(
                        "sr-only pe-2 text-sm sm:not-sr-only",
                        i === current ? "font-semibold text-ink" : "text-ink-3",
                      )}
                    >
                      {t(`stages.${s}`)}
                    </span>
                  </li>
                ))}
              </ol>
              <p aria-hidden="true" className="mt-3 text-sm text-ink-2 sm:hidden">
                {t("stepOf", { n: current + 1, total: STAGES.length })}{" "}
                <b className="font-semibold text-ink">{t(`stages.${STAGES[current] ?? "new"}`)}</b>
              </p>
            </>
          ) : null}

          <p
            role="status"
            className={cn(
              "mt-8 rounded-2xl border border-line p-6 text-lg",
              closed ? "bg-band" : "bg-surface",
            )}
          >
            {t(`now.${order.status}`, { hours: SITE.reply.hours, days: SITE.reply.days[locale] })}
          </p>

          {/* Payment */}
          {!closed && (deposit || final) ? (
            <section aria-labelledby="pay-title" className="mt-12 flex flex-col gap-4">
              <h2 id="pay-title" className="text-2xl">
                {t("payTitle")}
              </h2>
              <ul className="flex flex-col divide-y divide-line rounded-xl border border-line bg-surface">
                {[
                  [t("payDeposit"), deposit],
                  [t("payFinal"), final],
                ].map(([label, p]) =>
                  p && typeof p !== "string" ? (
                    <li
                      key={p.id}
                      className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div>
                        <p className="font-semibold">{label as string}</p>
                        <p className="num font-display text-3xl font-light">{usd(p.amountCents)}</p>
                      </div>
                      {p.status === "paid" && p.paidAt ? (
                        <Badge tone="success">{t("paid", { date: date(p.paidAt) })}</Badge>
                      ) : p.link ? (
                        <a
                          href={p.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={buttonClass({ size: "lg" })}
                        >
                          {t("payNow", { amount: usd(p.amountCents) })}
                          <ExternalIcon size={17} />
                        </a>
                      ) : (
                        <p className="text-sm text-ink-2">{t("payLinkSoon")}</p>
                      )}
                    </li>
                  ) : null,
                )}
              </ul>
              <p className="text-sm text-ink-3">{t("payNote")}</p>
            </section>
          ) : null}

          {/* Design */}
          {order.designUrl && !closed ? (
            <section
              aria-labelledby="design-title"
              className="mt-12 flex flex-col gap-4 rounded-xl border border-line bg-surface p-6"
            >
              <h2 id="design-title" className="text-2xl">
                {t("designTitle")}
              </h2>
              {order.designApprovedAt ? (
                <p className="flex items-center gap-2 font-medium text-success">
                  <CheckIcon size={18} />
                  {t("designApproved", { date: date(order.designApprovedAt) })}
                </p>
              ) : (
                <p className="text-ink-2">{t("designText")}</p>
              )}
              <div className="flex flex-wrap gap-3">
                <a
                  href={order.designUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={buttonClass({ variant: "secondary" })}
                >
                  {t("designOpen")}
                  <ExternalIcon size={16} />
                </a>
                {!order.designApprovedAt ? <DesignApprove token={token} /> : null}
              </div>
            </section>
          ) : null}

          {/* Files */}
          {!closed && order.status !== "paid_in_full" ? (
            <section aria-labelledby="files-title" className="mt-12 flex flex-col gap-4">
              <h2 id="files-title" className="text-2xl">
                {t("filesTitle")}
              </h2>
              <p className="text-ink-2">{uploadsEnabled() ? t("filesText") : t("uploadsOff")}</p>
              <FileList files={view.files} empty={t("filesNone")} />
              {uploadsEnabled() ? <FileUpload token={token} orderId={order.id} /> : null}
            </section>
          ) : null}

          {/* Summary */}
          <section aria-labelledby="summary-title" className="mt-12 flex flex-col gap-4">
            <h2 id="summary-title" className="text-2xl">
              {t("summaryTitle")}
            </h2>
            <ul className="flex flex-col gap-2 rounded-xl border border-line bg-surface p-5">
              {view.items.map((i) => (
                <li key={i.id} className="flex justify-between gap-4">
                  <span className={i.kind === "website" ? "font-semibold" : "text-ink-2"}>
                    {i.kind === "website" ? typeName : i.name}
                    {i.quantity > 1 ? ` ×${i.quantity}` : ""}
                  </span>
                  <span className={cn("num shrink-0", i.included && "text-success")}>
                    {i.included ? "✓" : usd(i.totalCents)}
                  </span>
                </li>
              ))}
              <li className="mt-2 flex justify-between gap-4 border-t border-line pt-3 font-semibold">
                <span>{t("total")}</span>
                <span className="num">{usd(order.totalCents)}</span>
              </li>
              {order.carePlan ? (
                <li className="text-sm text-ink-2">
                  {t("careMonthly", { price: usd(CARE_PLAN.monthly * 100) })}
                </li>
              ) : null}
            </ul>
          </section>

          {/* Review */}
          {order.status === "paid_in_full" || order.status === "delivered" ? (
            <section
              aria-labelledby="review-title"
              className="mt-12 flex flex-col gap-4 rounded-xl border border-line bg-band p-6"
            >
              <h2 id="review-title" className="text-2xl">
                {t("reviewTitle")}
              </h2>
              {view.hasReview ? (
                <p>{t("reviewDone")}</p>
              ) : (
                <>
                  <p className="text-ink-2">{t("reviewText")}</p>
                  <ReviewForm token={token} />
                </>
              )}
            </section>
          ) : null}

          <section
            aria-labelledby="contact-title"
            className="mt-12 flex flex-col gap-2 border-t border-line pt-8"
          >
            <h2 id="contact-title" className="text-xl">
              {t("contactTitle")}
            </h2>
            <p className="text-ink-2">
              {t("contactText", {
                discord: SITE.contact.discordUsername,
                email: SITE.contact.email,
                ref: order.ref,
              })}
            </p>
          </section>
        </main>
      </ClientMessages>
    </>
  );
}
