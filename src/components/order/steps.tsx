"use client";

import { useLocale, useTranslations } from "next-intl";
import { RadioGroup as RRadio } from "radix-ui";
import type { ReactNode } from "react";
import { ContactFields } from "@/components/site/contact-fields";
import { InlineLocal, LocalPrice } from "@/components/site/currency";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/display";
import { Field, Input, Textarea } from "@/components/ui/field";
import { CheckIcon, ClockIcon, MinusIcon, PlusIcon, SparkIcon } from "@/components/ui/icons";
import { RadioCard, selectOnArrow } from "@/components/ui/radio";
import { Switch } from "@/components/ui/switch";
import { Toggletip } from "@/components/ui/toggletip";
import {
  ADDONS,
  type AddonId,
  CARE_PLAN,
  EXTRA_PAGE_PRICE,
  GROUPS,
  MAX_EXTRA_PAGES,
  WEBSITE_TYPES,
  type WebsiteTypeId,
} from "@/config/pricing";
import { SITE } from "@/config/site";
import { formatUsd } from "@/core/money";
import { includedAddons, type Quote, type Selection } from "@/core/pricing";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/cn";
import type { DetailErrors, Details } from "./state";

export function StepHeading({
  title,
  intro,
  stepLabel,
}: {
  title: string;
  intro?: string;
  stepLabel: string;
}) {
  return (
    <div className="mb-8 flex flex-col gap-3">
      <p className="eyebrow">{stepLabel}</p>
      <h1 id="step-title" tabIndex={-1} className="text-3xl outline-none">
        {title}
      </h1>
      {intro ? <p className="max-w-[58ch] text-lg text-ink-2">{intro}</p> : null}
    </div>
  );
}

/* ---------- 1. Website type ---------- */

export function StepWebsite({
  selection,
  onType,
}: {
  selection: Selection;
  onType: (id: WebsiteTypeId) => void;
}) {
  const t = useTranslations("order.website");
  const locale = useLocale() as "en" | "ar";
  return (
    <RRadio.Root
      onKeyDown={selectOnArrow}
      value={selection.type}
      onValueChange={(v) => onType(v as WebsiteTypeId)}
      aria-labelledby="step-title"
      className="flex flex-col gap-10"
    >
      {GROUPS.map((g) => (
        <section key={g.id} aria-labelledby={`grp-${g.id}`} className="flex flex-col gap-3">
          <h2 id={`grp-${g.id}`} className="font-sans text-sm font-semibold tracking-normal text-ink-3">
            {g.name[locale]}
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {WEBSITE_TYPES.filter((w) => w.group === g.id).map((w) => (
              <RadioCard key={w.id} value={w.id} id={`type-${w.id}`} className="pe-12">
                <span className="flex flex-wrap items-center gap-2">
                  <span className="font-display text-lg font-bold">{w.name[locale]}</span>
                  {"recommended" in w && w.recommended ? (
                    <Badge tone="accent">{t("recommended")}</Badge>
                  ) : null}
                </span>
                <span className="text-[0.9375rem] text-ink-2">{w.description[locale]}</span>
                <span className="mt-2 flex w-full flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <span className="num font-semibold">
                    {t("from", { price: formatUsd(w.price * 100, locale) })}
                  </span>
                  <span className="flex items-center gap-1.5 text-sm text-ink-3">
                    <ClockIcon size={15} />
                    {t("days", { days: w.days })}
                  </span>
                </span>
                <LocalPrice cents={w.price * 100} className="-mt-1" />
              </RadioCard>
            ))}
          </div>
        </section>
      ))}
    </RRadio.Root>
  );
}

/* ---------- 2. Extras ---------- */

export function StepExtras({
  selection,
  quote,
  onToggle,
  onPages,
  onCare,
}: {
  selection: Selection;
  quote: Quote;
  onToggle: (id: AddonId, on: boolean) => void;
  onPages: (n: number) => void;
  onCare: (on: boolean) => void;
}) {
  const t = useTranslations("order.extras");
  const locale = useLocale() as "en" | "ar";
  const type = quote.type;
  const included = includedAddons(type.id, selection.carePlan);
  const suggested = new Set<string>(type.suggests);
  const usd = (c: number) => formatUsd(c, locale);

  return (
    <div className="flex flex-col gap-12">
      <section aria-label={t("title")}>
        {suggested.size > 0 ? (
          <p className="mb-4 flex items-start gap-2 text-sm text-ink-2">
            <SparkIcon size={16} className="mt-0.5 shrink-0 text-accent-text" />
            {t("suggestedHint")}
          </p>
        ) : null}
        <ul className="flex flex-col border-t border-line">
          {ADDONS.map((a) => {
            const inc = included.get(a.id);
            return (
              <li key={a.id} className="flex items-start gap-1 border-b border-line py-1">
                <Checkbox
                  id={`addon-${a.id}`}
                  className="flex-1"
                  checked={selection.addons.includes(a.id)}
                  onCheckedChange={(v) => onToggle(a.id, v === true)}
                  locked={Boolean(inc)}
                  lockedLabel={inc === "care" ? t("includedCare") : t("included")}
                  label={
                    <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      {a.name[locale]}
                      {suggested.has(a.id) && !inc ? <Badge tone="accent">{t("suggested")}</Badge> : null}
                    </span>
                  }
                  aside={
                    <>
                      +{usd(a.price * 100)}
                      <span className="block text-xs font-normal">
                        <InlineLocal cents={a.price * 100} />
                      </span>
                    </>
                  }
                />
                <span className="pt-2">
                  <Toggletip label={t("whatIs", { name: a.name[locale] })}>{a.help[locale]}</Toggletip>
                </span>
              </li>
            );
          })}
        </ul>
        {quote.rush ? (
          <p
            role="status"
            className="mt-4 flex items-center gap-2 rounded-md bg-accent-soft px-4 py-3 text-sm text-ink"
          >
            <ClockIcon size={16} className="shrink-0 text-accent-text" />
            {t("rushNote", { days: quote.deliveryDays, usual: type.days })}
          </p>
        ) : null}
      </section>

      <section aria-labelledby="pages-title" className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <h2 id="pages-title" className="text-xl">
            {t("pagesTitle")}
          </h2>
          <p className="max-w-[58ch] text-ink-2">{t("pagesHelp")}</p>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <fieldset className="inline-flex items-center rounded-md border border-line-strong bg-surface">
            <legend className="sr-only">{t("pagesLabel")}</legend>
            <button
              type="button"
              aria-label={t("fewer")}
              disabled={selection.extraPages <= 0}
              onClick={() => onPages(selection.extraPages - 1)}
              className="grid size-12 place-items-center rounded-s-md text-ink transition hover:bg-ink/[0.05] disabled:opacity-30"
            >
              <MinusIcon size={18} />
            </button>
            <output aria-live="polite" className="num w-12 text-center font-display text-xl font-bold">
              {selection.extraPages}
            </output>
            <button
              type="button"
              aria-label={t("more")}
              disabled={selection.extraPages >= MAX_EXTRA_PAGES}
              onClick={() => onPages(selection.extraPages + 1)}
              className="grid size-12 place-items-center rounded-e-md text-ink transition hover:bg-ink/[0.05] disabled:opacity-30"
            >
              <PlusIcon size={18} />
            </button>
          </fieldset>
          <span className="num text-ink-2">{t("pagesEach", { price: usd(EXTRA_PAGE_PRICE * 100) })}</span>
        </div>
      </section>

      <section
        aria-labelledby="care-title"
        className="flex flex-col gap-3 rounded-lg border border-line bg-band p-5"
      >
        <h2 id="care-title" className="text-xl">
          {t("careTitle")}
        </h2>
        <p className="text-ink-2">{CARE_PLAN.help[locale]}</p>
        <Switch
          id="care-plan"
          checked={selection.carePlan}
          onCheckedChange={onCare}
          label={t("careLabel")}
          description={t("careDesc", { price: usd(CARE_PLAN.monthly * 100) })}
        />
      </section>
    </div>
  );
}

/* ---------- 3. Details ---------- */

export function StepDetails({
  details,
  onChange,
  errors,
  touched,
  onTouch,
  errorText,
}: {
  details: Details;
  onChange: (patch: Partial<Details>) => void;
  errors: DetailErrors;
  touched: Record<string, boolean>;
  onTouch: (field: string) => void;
  errorText: (field: keyof DetailErrors) => string | null;
}) {
  const t = useTranslations("order.details");
  const tc = useTranslations("common");
  const show = (k: keyof DetailErrors) => (touched[k] && errors[k] ? errorText(k) : null);
  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-6 sm:grid-cols-2">
        <Field id="d-business" label={t("business")} required error={show("business")}>
          <Input
            value={details.business}
            onChange={(e) => onChange({ business: e.target.value })}
            onBlur={() => onTouch("business")}
            autoComplete="organization"
            enterKeyHint="next"
            maxLength={120}
          />
        </Field>
        <Field id="d-name" label={t("name")} optionalLabel={tc("optional")}>
          <Input
            value={details.name}
            onChange={(e) => onChange({ name: e.target.value })}
            autoComplete="name"
            enterKeyHint="next"
            maxLength={80}
          />
        </Field>
      </div>
      <ContactFields
        idPrefix="d"
        channel={details.channel}
        onChannel={(channel) => onChange({ channel })}
        contact={details.contact}
        onContact={(contact) => onChange({ contact })}
        onBlur={() => onTouch("contact")}
        error={show("contact")}
      />
      {details.channel !== "email" ? (
        <Field
          id="d-email"
          label={t("email")}
          hint={t("emailHint")}
          optionalLabel={tc("optional")}
          error={show("email")}
        >
          <Input
            type="email"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            dir="ltr"
            className="rtl:text-end"
            value={details.email}
            onChange={(e) => onChange({ email: e.target.value })}
            onBlur={() => onTouch("email")}
            enterKeyHint="next"
          />
        </Field>
      ) : null}
      <Field id="d-notes" label={t("notes")} optionalLabel={tc("optional")}>
        <Textarea
          value={details.notes}
          onChange={(e) => onChange({ notes: e.target.value })}
          placeholder={t("notesPlaceholder")}
          maxLength={2000}
          rows={5}
        />
      </Field>
      <p className="flex items-center gap-2 text-sm text-ink-3">
        <CheckIcon size={15} />
        {t("saved")}
      </p>
    </div>
  );
}

/* ---------- 4. Review ---------- */

export function StepReview({
  quote,
  selection,
  details,
  onEdit,
  children,
}: {
  quote: Quote;
  selection: Selection;
  details: Details;
  onEdit: (step: "website" | "extras" | "details") => void;
  /** The submit area. */
  children: ReactNode;
}) {
  const t = useTranslations("order.review");
  const tf = useTranslations("contactFields");
  const locale = useLocale() as "en" | "ar";
  const usd = (c: number) => formatUsd(c, locale);
  const chosen = quote.lines.filter((l) => l.kind === "addon");

  return (
    <div className="flex flex-col gap-8">
      <dl className="divide-y divide-line rounded-xl border border-line bg-surface">
        <ReviewRow
          label={t("website")}
          onEdit={() => onEdit("website")}
          editLabel={t("editLabel", { section: t("website") })}
          edit={t("edit")}
        >
          <span className="font-semibold">{quote.type.name[locale]}</span>
          <span className="num text-ink-2"> · {usd(quote.type.price * 100)}</span>
        </ReviewRow>
        <ReviewRow
          label={t("extras")}
          onEdit={() => onEdit("extras")}
          editLabel={t("editLabel", { section: t("extras") })}
          edit={t("edit")}
        >
          {chosen.length === 0 && selection.extraPages === 0 ? (
            <span className="text-ink-2">{t("noExtras")}</span>
          ) : (
            <ul className="flex flex-col gap-1">
              {chosen.map((l) => (
                <li key={l.code} className="flex justify-between gap-4">
                  <span>{ADDONS.find((a) => a.id === l.code)?.name[locale]}</span>
                  <span className={cn("num shrink-0", l.included ? "text-success" : "text-ink-2")}>
                    {l.included ? "✓" : usd(l.totalCents)}
                  </span>
                </li>
              ))}
              {selection.extraPages > 0 ? (
                <li className="flex justify-between gap-4">
                  <span>{t("pages", { count: selection.extraPages })}</span>
                  <span className="num shrink-0 text-ink-2">
                    {usd(selection.extraPages * EXTRA_PAGE_PRICE * 100)}
                  </span>
                </li>
              ) : null}
            </ul>
          )}
          <p className="mt-2 text-sm text-ink-2">
            {t("care")}:{" "}
            {selection.carePlan ? t("careYes", { price: usd(CARE_PLAN.monthly * 100) }) : t("careNo")}
          </p>
        </ReviewRow>
        <ReviewRow
          label={t("you")}
          onEdit={() => onEdit("details")}
          editLabel={t("editLabel", { section: t("you") })}
          edit={t("edit")}
        >
          <p className="font-semibold">{details.business}</p>
          {details.name ? <p>{details.name}</p> : null}
          <p className="text-ink-2">
            {t("replyOn", { channel: tf(details.channel) })}: <span dir="ltr">{details.contact}</span>
          </p>
          {details.email && details.channel !== "email" ? (
            <p className="text-ink-2" dir="ltr">
              {details.email}
            </p>
          ) : null}
          {details.notes ? (
            <p className="mt-2 whitespace-pre-wrap text-sm text-ink-2">{details.notes}</p>
          ) : null}
        </ReviewRow>
      </dl>

      <section aria-labelledby="next-title" className="flex flex-col gap-4">
        <h2 id="next-title" className="text-xl">
          {t("nextTitle")}
        </h2>
        <ol className="flex flex-col gap-3">
          {[
            t("next1", { hours: SITE.reply.hours, days: SITE.reply.days[locale] }),
            t("next2"),
            t("next3", { deposit: usd(quote.depositCents) }),
            t("next4", { final: usd(quote.finalCents) }),
          ].map((line, i) => (
            <li key={line} className="flex items-start gap-3">
              <span className="num grid size-6 shrink-0 place-items-center rounded-full bg-ink text-xs font-bold text-bg">
                {i + 1}
              </span>
              <span className="pt-px">{line}</span>
            </li>
          ))}
        </ol>
      </section>

      {children}

      <p className="text-sm text-ink-3">
        {t.rich("agree", {
          terms: (chunks) => (
            <Link href="/terms" target="_blank" className="underline underline-offset-2 hover:text-ink">
              {chunks}
            </Link>
          ),
          privacy: (chunks) => (
            <Link href="/privacy" target="_blank" className="underline underline-offset-2 hover:text-ink">
              {chunks}
            </Link>
          ),
        })}
      </p>
    </div>
  );
}

function ReviewRow({
  label,
  edit,
  editLabel,
  onEdit,
  children,
}: {
  label: string;
  edit: string;
  editLabel: string;
  onEdit: () => void;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2 p-5 sm:flex-row sm:gap-6">
      <dt className="w-32 shrink-0 text-sm font-semibold text-ink-3">{label}</dt>
      <dd className="flex flex-1 flex-col gap-2 sm:flex-row sm:justify-between sm:gap-6">
        <div>{children}</div>
        <button
          type="button"
          onClick={onEdit}
          aria-label={editLabel}
          className="min-h-11 rounded-md px-2 text-sm font-semibold text-accent-text hover:bg-accent-soft sm:-me-2"
        >
          {edit}
        </button>
      </dd>
    </div>
  );
}
