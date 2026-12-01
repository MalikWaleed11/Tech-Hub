import { getLocale, getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { buttonClass } from "@/components/ui/button";
import { Badge } from "@/components/ui/display";
import { ArrowRightIcon, ExternalIcon, PlusIcon } from "@/components/ui/icons";
import { WEBSITE_TYPES } from "@/config/pricing";
import { PROJECTS } from "@/config/projects";
import { SITE } from "@/config/site";
import { formatUsd } from "@/core/money";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { cn } from "@/lib/cn";
import { BrowserFrame, EmberDesktop, IronDesktop, SmileDesktop } from "./concept-sites";

/** Section heading block: eyebrow, title, optional intro. Left-aligned, never centred-everything. */
export function SectionHead({
  id,
  eyebrow,
  title,
  intro,
  aside,
  tone = "default",
  className,
}: {
  id: string;
  eyebrow: string;
  title: string;
  intro?: ReactNode;
  aside?: ReactNode;
  tone?: "default" | "inverse";
  className?: string;
}) {
  return (
    <div
      className={cn(
        "reveal mb-[clamp(32px,5vw,56px)] flex flex-wrap items-end justify-between gap-x-12 gap-y-6",
        className,
      )}
    >
      <div className="flex max-w-[44rem] flex-col gap-4">
        <p className={cn("eyebrow", tone === "inverse" && "text-on-deep-2")}>{eyebrow}</p>
        <h2 id={id} className="text-4xl">
          {title}
        </h2>
        {intro ? (
          <p className={cn("max-w-[56ch] text-lg", tone === "inverse" ? "text-on-deep-2" : "text-ink-2")}>
            {intro}
          </p>
        ) : null}
      </div>
      {aside}
    </div>
  );
}

/* ---------- Promises ---------- */

export async function Promises() {
  const t = await getTranslations("promises");
  const items = t.raw("items") as { title: string; text: string }[];
  return (
    <section aria-labelledby="promises-title" className="border-b border-line bg-band">
      <div className="container-page py-[clamp(40px,6vw,72px)]">
        <h2 id="promises-title" className="sr-only">
          {t("title")}
        </h2>
        <ol className="grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item, i) => (
            <li key={item.title} className="reveal flex flex-col gap-2 border-t-2 border-ink pt-4">
              <span className="num text-sm font-semibold text-accent-text">0{i + 1}</span>
              <h3 className="text-xl">{item.title}</h3>
              <p className="text-ink-2">{item.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ---------- About ---------- */

export async function About() {
  const t = await getTranslations("about");
  return (
    <section aria-labelledby="about-title" className="section defer-render">
      <div className="container-page grid gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <div className="reveal flex flex-col gap-4">
          <p className="eyebrow">{t("eyebrow")}</p>
          <h2 id="about-title" className="max-w-[12ch] text-4xl">
            {t("title")}
          </h2>
        </div>
        <div className="reveal flex max-w-[62ch] flex-col gap-5 text-lg">
          <p>{t("p1")}</p>
          <p>{t("p2")}</p>
          <p className="text-ink-2">{t("p3")}</p>
        </div>
      </div>
    </section>
  );
}

/* ---------- Work: real projects first (when they exist), then labelled concepts ---------- */

export async function Work() {
  const t = await getTranslations("work");
  const tc = await getTranslations("common");
  const locale = (await getLocale()) as Locale;
  const items = t.raw("items") as { name: string; kind: string; text: string }[];
  const concepts = [
    { url: "emberandsalt.com", node: <EmberDesktop compact /> },
    { url: "brightsmile.clinic", node: <SmileDesktop /> },
    { url: "ironyard.gym", node: <IronDesktop /> },
  ];
  return (
    <section id="work" aria-labelledby="work-title" className="section defer-render border-t border-line">
      <div className="container-page">
        <SectionHead id="work-title" eyebrow={t("eyebrow")} title={t("title")} intro={t("intro")} />

        {PROJECTS.length > 0 ? (
          <ul className="mb-16 grid gap-8 md:grid-cols-2">
            {PROJECTS.map((p) => (
              <li key={p.slug} className="flex flex-col gap-4">
                {/* biome-ignore lint/performance/noImgElement: real project screenshots are plain files in /public */}
                <img
                  src={p.image}
                  alt={p.imageAlt[locale]}
                  className="aspect-[4/3] w-full rounded-lg border border-line object-cover"
                  loading="lazy"
                />
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="text-2xl">{p.name}</h3>
                  <Badge tone="success">{t("real")}</Badge>
                </div>
                <p className="text-ink-2">{p.summary[locale]}</p>
                <Link
                  href={`/work/${p.slug}`}
                  className="inline-flex items-center gap-2 font-semibold text-accent-text"
                >
                  {t("viewCase")} <ArrowRightIcon size={18} className="flip-rtl" />
                </Link>
              </li>
            ))}
          </ul>
        ) : null}

        <ul className="grid gap-x-6 gap-y-12 md:grid-cols-3 lg:gap-x-8">
          {items.map((item, i) => (
            <li key={item.name} className="reveal flex flex-col gap-5">
              <div className="relative" aria-hidden="true">
                <BrowserFrame url={concepts[i]?.url ?? ""} className="shadow-2">
                  {concepts[i]?.node}
                </BrowserFrame>
              </div>
              <div className="flex flex-col gap-2">
                {/* Labels get their own row so long names never wrap around them. */}
                <p className="flex items-center gap-2.5 text-sm text-ink-3">
                  <Badge tone="neutral">{tc("concept")}</Badge>
                  {item.kind}
                </p>
                <h3 className="text-xl lg:text-2xl" lang="en">
                  {item.name}
                </h3>
                <p className="text-ink-2">{item.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------- Process ---------- */

export async function Process() {
  const t = await getTranslations("process");
  const steps = t.raw("steps") as { day: string; title: string; text: string }[];
  return (
    <section
      id="process"
      aria-labelledby="process-title"
      className="section defer-render bg-deep text-on-deep"
    >
      <div className="container-page">
        <SectionHead
          id="process-title"
          eyebrow={t("eyebrow")}
          title={t("title")}
          intro={t("intro")}
          tone="inverse"
        />
        <ol className="relative grid gap-10 md:grid-cols-4 md:gap-8">
          <span
            aria-hidden="true"
            className="absolute inset-y-3 start-[11px] w-[2px] bg-accent md:inset-x-3 md:inset-y-auto md:top-[11px] md:h-[2px] md:w-auto"
          />
          {steps.map((s) => (
            <li key={s.title} className="reveal relative flex flex-col gap-2 ps-12 md:ps-0 md:pt-14">
              <span
                aria-hidden="true"
                className="absolute start-0 top-0 size-6 rounded-full border-[3px] border-accent bg-deep"
              />
              <span className="font-display text-sm font-bold text-[#95a5ff]">{s.day}</span>
              <h3 className="text-xl">{s.title}</h3>
              <p className="text-on-deep-2">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ---------- Reviews: only rendered when real, approved reviews exist ---------- */

export async function Reviews({
  reviews,
}: {
  reviews: { body: string; displayName: string; businessLabel: string | null; rating: number }[];
}) {
  if (reviews.length === 0) return null;
  const t = await getTranslations("reviews");
  return (
    <section aria-labelledby="reviews-title" className="section border-t border-line">
      <div className="container-page">
        <SectionHead id="reviews-title" eyebrow={t("eyebrow")} title={t("title")} />
        <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {reviews.map((r) => (
            <li key={r.displayName + r.body.slice(0, 20)}>
              <figure className="flex h-full flex-col gap-4 border-t-2 border-ink pt-5">
                <p className="text-sm font-semibold text-accent-text">
                  <span aria-hidden="true">
                    {"★".repeat(r.rating)}
                    <span className="text-line-strong">{"★".repeat(5 - r.rating)}</span>
                  </span>
                  <span className="sr-only">{t("stars", { rating: r.rating })}</span>
                </p>
                <blockquote className="flex-1 text-lg">“{r.body}”</blockquote>
                <figcaption className="text-sm text-ink-2">
                  <b className="text-ink">{r.displayName}</b>
                  {r.businessLabel ? `, ${r.businessLabel}` : null}
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------- FAQ ---------- */

export async function Faq() {
  const t = await getTranslations("faq");
  const locale = (await getLocale()) as Locale;
  const items = t.raw("items") as { q: string; a: string }[];
  const cheapest = Math.min(...WEBSITE_TYPES.map((w) => w.price));
  const fill = (a: string) =>
    a.replace("{from}", formatUsd(cheapest * 100, locale)).replace("{rounds}", String(SITE.revisions.design));
  return (
    <section
      id="faq"
      aria-labelledby="faq-title"
      className="section defer-render border-t border-line bg-band"
    >
      <div className="container-page grid gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
        <div className="reveal flex flex-col gap-4 lg:sticky lg:top-[calc(var(--header-h)+32px)] lg:self-start">
          <p className="eyebrow">{t("eyebrow")}</p>
          <h2 id="faq-title" className="max-w-[12ch] text-4xl">
            {t("title")}
          </h2>
          <p className="mt-2 max-w-[34ch] text-ink-2">
            {t("askText", { hours: SITE.reply.hours, days: SITE.reply.days[locale] })}
          </p>
          <a
            href={SITE.contact.discordUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonClass({ variant: "secondary", className: "self-start" })}
          >
            {t("askCta")}
            <ExternalIcon size={17} />
          </a>
        </div>
        {/* Native <details>: accessible, works without JavaScript, and adds nothing to the page's JS. */}
        <div className="border-t border-line">
          {items.map((item) => (
            <details key={item.q} className="faq-item group border-b border-line">
              <summary className="flex min-h-16 cursor-pointer items-center justify-between gap-6 py-5 font-display text-lg font-semibold transition-colors hover:text-accent-text focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus">
                <h3 className="text-lg">{item.q}</h3>
                <span
                  aria-hidden="true"
                  className="faq-icon grid size-8 shrink-0 place-items-center rounded-full border border-line transition-[transform,background-color,border-color,color] duration-200 ease-out"
                >
                  <PlusIcon size={16} strokeWidth={2} />
                </span>
              </summary>
              <div className="max-w-[68ch] pb-6 text-ink-2">{fill(item.a)}</div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- Closing call to action ---------- */

export async function Closer() {
  const t = await getTranslations("closer");
  return (
    <section aria-labelledby="closer-title" className="bg-accent text-accent-ink">
      <div className="container-page flex flex-col gap-8 py-[clamp(56px,8vw,104px)] xl:flex-row xl:items-end xl:justify-between">
        <div className="flex max-w-[36rem] flex-col gap-4">
          <h2 id="closer-title" className="text-4xl">
            {t("title")}
          </h2>
          <p className="text-lg text-white/85">{t("text")}</p>
        </div>
        <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
          <Link href="/order/website" className={buttonClass({ variant: "inverse", size: "lg" })}>
            {t("cta")}
            <ArrowRightIcon size={19} className="flip-rtl" />
          </Link>
          <a
            href={SITE.contact.discordUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonClass({
              variant: "inverse-outline",
              size: "lg",
              className: "border-white/50 text-white",
            })}
          >
            {t("secondary")}
            <ExternalIcon size={17} />
          </a>
        </div>
      </div>
    </section>
  );
}
