import { getLocale, getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { buttonClass } from "@/components/ui/button";
import { Badge } from "@/components/ui/display";
import {
  ArrowRightIcon,
  CardIcon,
  ClockIcon,
  ExternalIcon,
  GlobeIcon,
  KeyIcon,
  LockIcon,
  MessageIcon,
  PhoneIcon,
  PlusIcon,
  SparkIcon,
} from "@/components/ui/icons";
import { RollText } from "@/components/ui/roll-text";
import { WEBSITE_TYPES } from "@/config/pricing";
import { PROJECTS } from "@/config/projects";
import { SITE } from "@/config/site";
import { formatUsd } from "@/core/money";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { cn } from "@/lib/cn";
import {
  BrowserFrame,
  EmberDesktop,
  EmberMobile,
  IronDesktop,
  PhoneFrame,
  SmileDesktop,
} from "./concept-sites";

/**
 * Section heading in the reference layout: a mono label, a large light title that settles into focus as it
 * scrolls in, and a short note on the far side.
 */
export function SectionHead({
  id,
  eyebrow,
  title,
  intro,
  aside,
  center,
  className,
}: {
  id: string;
  eyebrow: string;
  title: string;
  intro?: ReactNode;
  aside?: ReactNode;
  center?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "mb-[clamp(40px,6vw,64px)]",
        center
          ? "mx-auto flex max-w-2xl flex-col items-center text-center"
          : "flex flex-col gap-8 md:flex-row md:items-end md:justify-between",
        className,
      )}
    >
      <div className={cn("flex flex-col gap-5", center ? "items-center" : "max-w-[40rem]")}>
        <p className={cn("eyebrow", center && "self-center")}>{eyebrow}</p>
        <h2 id={id} className="title-reveal text-4xl font-light leading-[1.05]">
          {title}
        </h2>
        {intro && center ? <p className="max-w-[52ch] leading-relaxed text-ink-2">{intro}</p> : null}
      </div>
      {!center
        ? (aside ?? (intro ? <p className="max-w-xs text-sm leading-relaxed text-ink-3">{intro}</p> : null))
        : null}
    </div>
  );
}

/** Numbered mono label: "01". */
function Num({ n }: { n: number }) {
  return (
    <span className="mono text-ink-3" dir="ltr">
      {String(n).padStart(2, "0")}
    </span>
  );
}

/** Small icon in a hairline square, as on the reference design's cards. */
function IconBox({ children, inverse }: { children: ReactNode; inverse?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid size-10 shrink-0 place-items-center rounded-xl border",
        inverse ? "border-white/20 text-on-deep" : "border-line text-ink-2",
      )}
    >
      {children}
    </span>
  );
}

/* ---------- About ---------- */

export async function About() {
  const t = await getTranslations("about");
  const locale = (await getLocale()) as Locale;
  const points = t.raw("points") as string[];
  const how = t.raw("how") as { title: string; text: string }[];
  const fill = (s: string) => s.replace("{rounds}", String(SITE.revisions.design));
  const glance = [
    [t("glance.based"), t("glance.basedValue", { location: SITE.location[locale] })],
    [t("glance.works"), t("glance.worksValue")],
    [t("glance.languages"), t("glance.languagesValue")],
    [
      t("glance.replies"),
      t("glance.repliesValue", { hours: SITE.reply.hours, days: SITE.reply.days[locale] }),
    ],
    [t("glance.payments"), t("glance.paymentsValue")],
  ];
  return (
    <section id="about" aria-labelledby="about-title" className="section defer-render">
      <div className="container-page grid gap-x-20 gap-y-12 lg:grid-cols-2">
        <div className="flex flex-col">
          <p className="eyebrow">{t("eyebrow")}</p>
          <h2 id="about-title" className="title-reveal mt-5 max-w-[14ch] text-4xl font-light leading-[1.05]">
            {t("title")}
          </h2>
          <p className="reveal mt-6 max-w-[56ch] text-lg leading-relaxed text-ink-2">{t("body")}</p>
          <ul className="mt-10 flex flex-col gap-4">
            {points.map((p) => (
              <li key={p} className="reveal flex gap-4">
                <span aria-hidden="true" className="w-px shrink-0 bg-ink/15" />
                <span className="text-ink-2">{p}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="flex flex-col justify-end gap-3">
          <div className="spot reveal rounded-2xl border border-line bg-surface p-6 sm:p-7">
            <p className="eyebrow">{t("howTitle")}</p>
            <ol className="mt-6 flex flex-col gap-5">
              {how.map((s, i) => (
                <li key={s.title} className="flex gap-4">
                  <span className="pt-0.5">
                    <Num n={i + 1} />
                  </span>
                  <span>
                    <span className="block font-medium">{s.title}</span>
                    <span className="block text-sm text-ink-3">{fill(s.text)}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
          <div className="spot reveal rounded-2xl border border-line bg-surface p-6 sm:p-7">
            <p className="eyebrow">{t("glanceTitle")}</p>
            <dl className="mt-4 divide-y divide-line text-sm">
              {glance.map(([k, v]) => (
                <div key={k} className="flex justify-between gap-6 py-3">
                  <dt className="shrink-0 text-ink-3">{k}</dt>
                  <dd className="text-end">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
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
          <ul className="mb-16 grid gap-3 md:grid-cols-2">
            {PROJECTS.map((p) => (
              <li
                key={p.slug}
                className="spot flex flex-col gap-4 rounded-2xl border border-line bg-surface p-3"
              >
                {/* biome-ignore lint/performance/noImgElement: real project screenshots are plain files in /public */}
                <img
                  src={p.image}
                  alt={p.imageAlt[locale]}
                  className="aspect-[4/3] w-full rounded-xl object-cover"
                  loading="lazy"
                />
                <div className="flex flex-col gap-2 px-3 pb-3">
                  <Badge tone="success" className="self-start">
                    {t("real")}
                  </Badge>
                  <h3 className="text-2xl font-light">{p.name}</h3>
                  <p className="text-sm text-ink-2">{p.summary[locale]}</p>
                  <Link
                    href={`/work/${p.slug}`}
                    className="mt-2 inline-flex items-center gap-2 text-sm font-medium text-accent-text"
                  >
                    <RollText>{t("viewCase")}</RollText>
                    <ArrowRightIcon size={16} className="nudge nudge-x flip-rtl" />
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        ) : null}

        <ul className="grid gap-3 md:grid-cols-3">
          {items.map((item, i) => (
            <li
              key={item.name}
              className="spot reveal flex flex-col gap-5 rounded-2xl border border-line bg-surface p-3 transition-colors duration-300 hover:border-ink/20"
            >
              <div aria-hidden="true">
                <BrowserFrame url={concepts[i]?.url ?? ""} className="shadow-1">
                  {concepts[i]?.node}
                </BrowserFrame>
              </div>
              <div className="flex flex-col gap-2 px-3 pb-4">
                <p className="flex items-center gap-2.5 text-sm text-ink-3">
                  <Num n={i + 1} />
                  <Badge tone="neutral">{tc("concept")}</Badge>
                  {item.kind}
                </p>
                <h3 className="mt-1 text-2xl font-light" lang="en">
                  {item.name}
                </h3>
                <p className="text-sm leading-relaxed text-ink-2">{item.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------- Process: four tall numbered cards ---------- */

const PROCESS_ICONS = [MessageIcon, SparkIcon, CardIcon, GlobeIcon];

export async function Process() {
  const t = await getTranslations("process");
  const steps = t.raw("steps") as { day: string; title: string; text: string }[];
  return (
    <section
      id="process"
      aria-labelledby="process-title"
      className="section defer-render border-t border-line"
    >
      <div className="container-page">
        <SectionHead id="process-title" eyebrow={t("eyebrow")} title={t("title")} intro={t("intro")} />
        <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => {
            const Icon = PROCESS_ICONS[i] ?? SparkIcon;
            return (
              <li
                key={s.title}
                className="spot reveal flex min-h-[19rem] flex-col rounded-2xl border border-line bg-surface p-7"
              >
                <div className="flex items-start justify-between gap-4">
                  <span className="flex items-center gap-3">
                    <Num n={i + 1} />
                    <span className="mono text-accent-text">{s.day}</span>
                  </span>
                  <Icon size={20} strokeWidth={1.5} className="text-ink-3" />
                </div>
                <div className="mt-auto pt-14">
                  <h3 className="text-2xl font-light">{s.title}</h3>
                  {/* Room for four lines, so the titles line up across the row */}
                  <p className="mt-3 text-sm leading-relaxed text-ink-2 lg:min-h-[4lh]">{s.text}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

/* ---------- Why Tech-Hub Launch: one ink feature card, then six promises ---------- */

const PROMISE_ICONS = [LockIcon, MessageIcon, CardIcon, KeyIcon, GlobeIcon, ClockIcon];

export async function Promises() {
  const t = await getTranslations("promises");
  const items = t.raw("items") as { title: string; text: string }[];
  return (
    <section aria-labelledby="promises-title" className="section defer-render border-t border-line">
      <div className="container-page">
        <SectionHead id="promises-title" eyebrow={t("eyebrow")} title={t("title")} />
        <div className="grid grid-cols-12 gap-3">
          <div className="spot reveal col-span-12 grid overflow-hidden rounded-2xl bg-deep text-on-deep md:grid-cols-12">
            <div className="relative z-10 flex flex-col justify-end gap-4 p-8 md:col-span-6 md:p-12">
              <IconBox inverse>
                <PhoneIcon size={18} />
              </IconBox>
              <h3 className="max-w-[18ch] text-3xl font-light">{t("featureTitle")}</h3>
              <p className="max-w-[46ch] text-sm leading-relaxed text-on-deep-2">{t("featureText")}</p>
            </div>
            <div
              aria-hidden="true"
              dir="ltr"
              className="relative flex items-end justify-center overflow-hidden px-8 pt-10 md:col-span-6 md:pt-14"
            >
              <div className="pointer-events-none absolute inset-0 [background:radial-gradient(60%_60%_at_50%_100%,color-mix(in_oklab,var(--accent)_45%,transparent),transparent_70%)]" />
              <div className="relative w-[min(240px,60%)] translate-y-[18%]">
                <PhoneFrame>
                  <EmberMobile />
                </PhoneFrame>
              </div>
            </div>
          </div>
          {items.map((item, i) => {
            const Icon = PROMISE_ICONS[i] ?? SparkIcon;
            return (
              <div
                key={item.title}
                className="spot reveal col-span-12 flex min-h-[13rem] flex-col gap-5 rounded-2xl border border-line bg-surface p-8 sm:col-span-6 lg:col-span-4"
              >
                <IconBox>
                  <Icon size={18} strokeWidth={1.6} />
                </IconBox>
                <div>
                  <h3 className="text-xl font-light">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-2">{item.text}</p>
                </div>
              </div>
            );
          })}
        </div>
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
        <ul className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {reviews.map((r) => (
            <li key={r.displayName + r.body.slice(0, 20)}>
              <figure className="spot flex h-full flex-col gap-5 rounded-2xl border border-line bg-surface p-8">
                <p className="text-sm text-accent-text">
                  <span aria-hidden="true">
                    {"★".repeat(r.rating)}
                    <span className="text-line-strong">{"★".repeat(5 - r.rating)}</span>
                  </span>
                  <span className="sr-only">{t("stars", { rating: r.rating })}</span>
                </p>
                <blockquote className="flex-1 font-display text-xl font-light leading-snug">
                  “{r.body}”
                </blockquote>
                <figcaption className="text-sm text-ink-3">
                  <span className="text-ink">{r.displayName}</span>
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

/* ---------- FAQ: numbered questions, native <details> ---------- */

export async function Faq() {
  const t = await getTranslations("faq");
  const locale = (await getLocale()) as Locale;
  const items = t.raw("items") as { q: string; a: string }[];
  const cheapest = Math.min(...WEBSITE_TYPES.map((w) => w.price));
  const fill = (a: string) =>
    a.replace("{from}", formatUsd(cheapest * 100, locale)).replace("{rounds}", String(SITE.revisions.design));
  return (
    <section id="faq" aria-labelledby="faq-title" className="section border-t border-line">
      <div className="container-page grid gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
        <div className="flex flex-col gap-5 lg:sticky lg:top-[calc(var(--header-h)+32px)] lg:self-start">
          <p className="eyebrow">{t("eyebrow")}</p>
          <h2 id="faq-title" className="title-reveal max-w-[14ch] text-4xl font-light leading-[1.05]">
            {t("title")}
          </h2>
          <p className="mt-1 max-w-[34ch] text-sm leading-relaxed text-ink-2">
            {t("askText", { hours: SITE.reply.hours, days: SITE.reply.days[locale] })}
          </p>
          <a
            href={SITE.contact.discordUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonClass({ variant: "secondary", className: "self-start" })}
          >
            <RollText>{t("askCta")}</RollText>
            <ExternalIcon size={16} className="nudge" />
          </a>
        </div>
        {/* Native <details>: accessible, works without JavaScript, and adds nothing to the page's JS. */}
        <div className="border-t border-line">
          {items.map((item, i) => (
            <details key={item.q} className="faq-item group border-b border-line">
              <summary className="flex min-h-16 cursor-pointer items-center justify-between gap-6 py-6 transition-colors hover:text-ink-2 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus">
                <span className="flex items-baseline gap-4">
                  <Num n={i + 1} />
                  <h3 className="font-sans text-[1.0625rem] font-normal tracking-normal">{item.q}</h3>
                </span>
                <PlusIcon
                  size={18}
                  strokeWidth={1.5}
                  aria-hidden="true"
                  className="faq-icon shrink-0 text-ink-3 transition-transform duration-300"
                />
              </summary>
              <div className="max-w-[64ch] pb-7 ps-9 pe-10 text-sm leading-relaxed text-ink-2">
                {fill(item.a)}
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- Closing call to action, on a hairline grid ---------- */

export async function Closer() {
  const t = await getTranslations("closer");
  return (
    <section aria-labelledby="closer-title" className="relative overflow-hidden border-t border-line">
      <div
        aria-hidden="true"
        className="bg-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_bottom,black,transparent_70%)]"
      />
      <div className="container-page relative flex flex-col items-center py-[clamp(96px,12vw,144px)] text-center">
        <h2 id="closer-title" className="title-reveal max-w-[16ch] text-5xl font-light leading-[1.02]">
          {t("title")}
        </h2>
        <p className="mt-6 max-w-[44ch] leading-relaxed text-ink-2">{t("text")}</p>
        <div className="mt-10 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row">
          <Link href="/order/website" className={buttonClass({ size: "lg", className: "w-full sm:w-auto" })}>
            <RollText>{t("cta")}</RollText>
            <ArrowRightIcon size={18} className="nudge nudge-x flip-rtl" />
          </Link>
          <a
            href={SITE.contact.discordUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonClass({ variant: "secondary", size: "lg", className: "w-full sm:w-auto" })}
          >
            <RollText>{t("secondary")}</RollText>
            <ExternalIcon size={16} className="nudge" />
          </a>
        </div>
      </div>
    </section>
  );
}
