"use client";

import { useLocale, useTranslations } from "next-intl";
import { Button, buttonClass } from "@/components/ui/button";
import { AlertIcon, CheckIcon, CopyIcon, ExternalIcon, MailIcon } from "@/components/ui/icons";
import { toast } from "@/components/ui/toast-store";
import { SITE } from "@/config/site";
import { formatUsd } from "@/core/money";
import { Link } from "@/i18n/navigation";
import { copyText, type SentOrder } from "./state";

/** The confirmation after an order. Never a dead end: status link, timeline, copy buttons, next steps. */
export function SentView({ sent }: { sent: SentOrder }) {
  const t = useTranslations("order.sent");
  const tf = useTranslations("contactFields");
  const locale = useLocale() as "en" | "ar";
  const usd = (c: number) => formatUsd(c, locale);
  const mailto = `mailto:${SITE.contact.email}?subject=${encodeURIComponent(`Order ${sent.ref}`)}&body=${encodeURIComponent(sent.summary)}`;
  const fallback = sent.kind === "fallback";

  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-col gap-4">
        <span className="grid size-14 animate-pop-in place-items-center rounded-full bg-success-soft text-success">
          <CheckIcon size={28} strokeWidth={2.4} />
        </span>
        <h1 id="step-title" tabIndex={-1} className="text-4xl outline-none">
          {fallback ? t("fallbackTitle", { ref: sent.ref }) : t("title", { ref: sent.ref })}
        </h1>
        <p className="max-w-[56ch] text-lg text-ink-2">
          {fallback
            ? t("fallbackLead", { channel: tf(sent.channel), hours: SITE.reply.hours })
            : t("lead", {
                channel: tf(sent.channel),
                hours: SITE.reply.hours,
                days: SITE.reply.days[locale],
              })}
        </p>
      </div>

      {sent.statusUrl ? (
        <section
          aria-labelledby="status-link-title"
          className="flex flex-col gap-4 rounded-xl border border-line bg-surface p-6 shadow-1"
        >
          <h2 id="status-link-title" className="text-xl">
            {t("statusTitle")}
          </h2>
          <p className="text-ink-2">{t("statusText")}</p>
          <p dir="ltr" className="break-all rounded-md bg-sunken px-3 py-2.5 font-mono text-sm text-ink-2">
            {sent.statusUrl}
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <a href={sent.statusUrl} className={buttonClass({ className: "w-full sm:w-auto" })}>
              {t("openStatus")}
            </a>
            <Button
              variant="secondary"
              className="w-full sm:w-auto"
              onClick={async () => {
                if (sent.statusUrl && (await copyText(sent.statusUrl)))
                  toast({ title: t("copyLink"), tone: "success" });
              }}
            >
              <CopyIcon size={17} />
              {t("copyLink")}
            </Button>
          </div>
        </section>
      ) : null}

      <section aria-labelledby="timeline-title" className="flex flex-col gap-5">
        <h2 id="timeline-title" className="text-xl">
          {t("timelineTitle")}
        </h2>
        <ol className="relative flex flex-col gap-6 ps-10">
          <span aria-hidden="true" className="absolute inset-y-3 start-[11px] w-0.5 bg-line" />
          {[
            [t("t1"), t("t1d")],
            [t("t2"), t("t2d", { deposit: usd(sent.depositCents) })],
            [t("t3"), t("t3d", { days: sent.deliveryDays })],
            [t("t4"), t("t4d", { final: usd(sent.finalCents) })],
          ].map(([title, text], i) => (
            <li key={title} className="relative flex flex-col gap-0.5">
              <span
                aria-hidden="true"
                className={
                  i === 0
                    ? "absolute -start-10 top-0.5 size-6 rounded-full border-4 border-accent bg-bg"
                    : "absolute -start-10 top-0.5 size-6 rounded-full border-2 border-line-strong bg-bg"
                }
              />
              <b className="font-semibold">{title}</b>
              <span className="text-ink-2">{text}</span>
            </li>
          ))}
        </ol>
      </section>

      <section
        aria-labelledby="message-title"
        className="flex flex-col gap-4 rounded-xl border border-line bg-band p-6"
      >
        <h2 id="message-title" className="text-xl">
          {t("messageTitle")}
        </h2>
        <p className="text-ink-2">{t("messageText", { discord: SITE.contact.discordUsername })}</p>
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <Button
            variant="secondary"
            onClick={async () => {
              if (await copyText(sent.summary)) toast({ title: t("summaryCopied"), tone: "success" });
            }}
          >
            <CopyIcon size={17} />
            {t("copySummary")}
          </Button>
          <a
            href={SITE.contact.discordUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonClass({ variant: "ghost" })}
          >
            {t("openDiscord")}
            <ExternalIcon size={16} />
          </a>
          <a href={mailto} className={buttonClass({ variant: "ghost" })}>
            <MailIcon size={17} />
            {t("sendEmail")}
          </a>
        </div>
      </section>

      <div className="flex flex-wrap gap-x-6 gap-y-2">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center font-semibold text-accent-text underline-offset-4 hover:underline"
        >
          {t("home")}
        </Link>
      </div>
    </div>
  );
}

/** Shown when the order couldn't reach me at all. The summary can still be copied and sent by hand. */
export function OfflineView({
  summary,
  onRetry,
  retrying,
}: {
  summary: string;
  onRetry: () => void;
  retrying: boolean;
}) {
  const t = useTranslations("order.sent");
  const mailto = `mailto:${SITE.contact.email}?subject=${encodeURIComponent("Order request")}&body=${encodeURIComponent(summary)}`;
  return (
    <div role="alert" className="flex flex-col gap-5 rounded-xl border border-danger/30 bg-danger-soft p-6">
      <div className="flex items-start gap-3">
        <AlertIcon size={22} className="mt-1 shrink-0 text-danger" />
        <div className="flex flex-col gap-2">
          <h2 className="text-xl">{t("offlineTitle")}</h2>
          <p className="text-ink-2">{t("offlineLead", { discord: SITE.contact.discordUsername })}</p>
        </div>
      </div>
      <pre className="max-h-64 overflow-auto whitespace-pre-wrap rounded-md bg-surface p-4 text-sm text-ink-2">
        {summary}
      </pre>
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <Button onClick={onRetry} loading={retrying}>
          {t("retry")}
        </Button>
        <Button
          variant="secondary"
          onClick={async () => {
            if (await copyText(summary)) toast({ title: t("summaryCopied"), tone: "success" });
          }}
        >
          <CopyIcon size={17} />
          {t("copySummary")}
        </Button>
        <a href={mailto} className={buttonClass({ variant: "ghost" })}>
          <MailIcon size={17} />
          {t("sendEmail")}
        </a>
      </div>
    </div>
  );
}
