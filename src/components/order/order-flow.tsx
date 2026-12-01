"use client";

import { useLocale, useTranslations } from "next-intl";
import { startTransition, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useContactErrorText } from "@/components/site/contact-fields";
import { useCurrency } from "@/components/site/currency";
import { FormFailure } from "@/components/site/mockup-form";
import { Turnstile } from "@/components/site/turnstile";
import { Button } from "@/components/ui/button";
import { Stepper } from "@/components/ui/display";
import { ArrowLeftIcon, ArrowRightIcon, LockIcon } from "@/components/ui/icons";
import type { AddonId, WebsiteTypeId } from "@/config/pricing";
import { quote as computeQuote, defaultSelection, type Selection } from "@/core/pricing";
import { normalizeSelection, parseSelection, serializeSelection } from "@/core/selection";
import { track } from "@/lib/analytics";
import { postJson, type SubmitError } from "@/lib/submit";
import { OfflineView, SentView } from "./sent";
import {
  clearDraft,
  type DetailErrors,
  type Draft,
  freshDraft,
  isStep,
  loadDraft,
  loadSent,
  navigate,
  orderSummaryText,
  type SentOrder,
  STEPS,
  type Step,
  saveDraft,
  saveSent,
  useLocationString,
  validateDetails,
} from "./state";
import { StepDetails, StepExtras, StepHeading, StepReview, StepWebsite } from "./steps";
import { MobileBar, SummaryPanel } from "./summary";

interface OrderCreated {
  ref: string;
  statusUrl: string | null;
  totalCents: number;
  depositCents: number;
  finalCents: number;
  deliveryDays: number;
  fallback?: boolean;
}

/**
 * The order configurator. The step lives in the path (/order/extras) and the choices in the query string
 * (?type=business&add=copy), so Back/Forward work and a link can be shared. Typed details autosave on this
 * device. Moving between steps uses the History API, so it's instant and keeps everything in memory.
 */
export function OrderFlow({ initialStep }: { initialStep: Step }) {
  const t = useTranslations("order");
  const tc = useTranslations("common");
  const locale = useLocale() as "en" | "ar";
  const location = useLocationString();
  const [pathname = "", search = ""] = (location ?? "").split("?");
  const currency = useCurrency();
  const contactErrText = useContactErrorText();

  const prefix = locale === "ar" ? "/ar" : "";
  const stepFromPath = location ? (pathname.split("/").filter(Boolean).pop() ?? initialStep) : initialStep;
  const step: Step = isStep(stepFromPath) ? stepFromPath : initialStep;

  // Before hydration, render the defaults so the page has real content immediately.
  const [mounted, setMounted] = useState(false);
  const [draft, setDraft] = useState<Draft>(() => freshDraft());
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<SubmitError | "conflict" | null>(null);
  const [offline, setOffline] = useState(false);
  const [sent, setSent] = useState<SentOrder | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  const firstRender = useRef(true);

  const selection: Selection = useMemo(() => {
    if (!mounted) return defaultSelection();
    return parseSelection(new URLSearchParams(search));
  }, [mounted, search]);
  const quote = useMemo(() => computeQuote(selection), [selection]);
  const errors: DetailErrors = useMemo(() => validateDetails(draft.details), [draft.details]);

  /* ---------- Load the draft, restore choices, and record the funnel start ---------- */
  useEffect(() => {
    const d = loadDraft();
    if (!new URLSearchParams(window.location.search).has("type") && d.selection) {
      navigate(`${window.location.pathname}?${serializeSelection(d.selection)}`, "replace");
    }
    // Low priority, so restoring the draft never blocks the first interaction.
    startTransition(() => {
      setDraft(d);
      setSent(loadSent());
      setMounted(true);
    });
    track("started_order");
  }, []);

  useEffect(() => {
    if (mounted) saveDraft({ ...draft, selection });
  }, [mounted, draft, selection]);

  useEffect(() => {
    if (step === "review") track("reached_review");
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    // Move focus to the new step's heading so keyboard and screen reader users land in the right place.
    window.scrollTo({
      top: 0,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
    headingRef.current?.querySelector<HTMLElement>("#step-title")?.focus({ preventScroll: true });
  }, [step]);

  /* ---------- URL updates ---------- */
  const setSelection = useCallback((next: Selection) => {
    const clean = normalizeSelection(next);
    navigate(`${window.location.pathname}?${serializeSelection(clean)}`, "replace");
  }, []);

  const goTo = useCallback(
    (s: Step) => {
      const query = s === "sent" ? "" : `?${serializeSelection(selection)}`;
      navigate(`${prefix}/order/${s}${query}`, "push");
    },
    [prefix, selection],
  );

  // Arriving at the review step with incomplete details (e.g. from a shared link) sends you to details.
  useEffect(() => {
    if (mounted && step === "review" && Object.keys(errors).length > 0) {
      navigate(`${prefix}/order/details?${serializeSelection(selection)}`, "replace");
    }
  }, [mounted, step, errors, prefix, selection]);

  /* ---------- Actions ---------- */
  const patchDetails = (patch: Partial<typeof draft.details>) =>
    setDraft((d) => ({ ...d, details: { ...d.details, ...patch } }));

  const detailErrorText = (k: keyof DetailErrors): string | null => {
    const e = errors[k];
    if (!e) return null;
    if (k === "business") return tc("errorBusiness");
    if (k === "email") return tc("errorEmail");
    return contactErrText(
      e === "required" || e === "discord" || e === "whatsapp" || e === "email" ? e : "required",
    );
  };

  function continueFrom(s: Step) {
    if (s === "details") {
      setTouched({ business: true, contact: true, email: true });
      if (Object.keys(errors).length > 0) {
        const first = errors.business ? "d-business" : errors.contact ? "d-contact" : "d-email";
        document.getElementById(first)?.focus();
        return;
      }
    }
    const i = STEPS.indexOf(s as (typeof STEPS)[number]);
    const next = STEPS[i + 1];
    if (next) goTo(next);
  }

  async function submit() {
    if (busy) return;
    setBusy(true);
    setFailure(null);
    setOffline(false);
    const d = draft.details;
    const result = await postJson<OrderCreated>(
      "/api/orders",
      {
        selection,
        client: {
          name: d.name,
          business: d.business,
          channel: d.channel,
          contact: d.contact,
          email: d.channel === "email" ? "" : d.email,
        },
        notes: d.notes,
        currency: currency ?? "USD",
        locale,
        bot: { website: "", elapsedMs: Date.now() - draft.startedAt, turnstileToken: token ?? undefined },
      },
      { "Idempotency-Key": draft.idempotencyKey },
    );
    setBusy(false);

    if (result.ok) {
      const r = result.data;
      const s: SentOrder = {
        kind: r.fallback ? "fallback" : "saved",
        ref: r.ref,
        statusUrl: r.statusUrl,
        channel: d.channel,
        depositCents: r.depositCents,
        finalCents: r.finalCents,
        deliveryDays: r.deliveryDays,
        summary: orderSummaryText(quote, d, r.ref),
      };
      track(r.fallback ? "order_fallback" : "submitted_order", { type: selection.type });
      saveSent(s);
      setSent(s);
      clearDraft();
      setDraft(freshDraft());
      navigate(`${prefix}/order/sent`, "replace");
      return;
    }
    if (result.error.kind === "network" || result.error.kind === "server") {
      setOffline(true);
      return;
    }
    if (result.error.kind === "validation" && Object.keys(result.error.fields).length === 0) {
      setFailure(result.error);
      return;
    }
    setFailure(result.error);
  }

  /* ---------- Render ---------- */
  if (step === "sent") {
    return (
      <div className="mx-auto w-full max-w-3xl" ref={headingRef}>
        {sent ? (
          <SentView sent={sent} />
        ) : mounted ? (
          <div className="flex flex-col items-start gap-4">
            <h1 id="step-title" tabIndex={-1} className="text-3xl outline-none">
              {t("title")}
            </h1>
            <Button onClick={() => goTo("website")}>{t("sent.newOrder")}</Button>
          </div>
        ) : null}
      </div>
    );
  }

  const index = STEPS.indexOf(step);
  const stepLabel = t("stepOf", { n: index + 1, total: STEPS.length });
  const nextLabel =
    step === "website"
      ? t("nav.toExtras")
      : step === "extras"
        ? t("nav.toDetails")
        : step === "details"
          ? t("nav.toReview")
          : t("review.submit");
  const primary = step === "review" ? submit : () => continueFrom(step);

  return (
    <div className="grid gap-10 pb-28 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-14 lg:pb-0">
      <div className="flex min-w-0 flex-col" ref={headingRef}>
        <Stepper
          className="mb-10"
          label={t("stepsLabel")}
          current={index}
          steps={STEPS.map((s) => ({ key: s, label: t(`steps.${s}`) }))}
          renderLink={(s, children) => (
            <button type="button" onClick={() => goTo(s.key as Step)} className="rounded-md hover:opacity-80">
              {children}
            </button>
          )}
        />

        {step === "website" ? (
          <>
            <StepHeading stepLabel={stepLabel} title={t("website.title")} intro={t("website.intro")} />
            <StepWebsite
              selection={selection}
              onType={(type: WebsiteTypeId) => setSelection({ ...selection, type })}
            />
          </>
        ) : null}

        {step === "extras" ? (
          <>
            <StepHeading
              stepLabel={stepLabel}
              title={t("extras.title")}
              intro={t("extras.intro", { type: quote.type.name[locale] })}
            />
            <StepExtras
              selection={selection}
              quote={quote}
              onToggle={(id: AddonId, on) =>
                setSelection({
                  ...selection,
                  addons: on ? [...selection.addons, id] : selection.addons.filter((a) => a !== id),
                })
              }
              onPages={(n) => setSelection({ ...selection, extraPages: Math.max(0, n) })}
              onCare={(on) => setSelection({ ...selection, carePlan: on })}
            />
          </>
        ) : null}

        {step === "details" ? (
          <>
            <StepHeading stepLabel={stepLabel} title={t("details.title")} intro={t("details.intro")} />
            <form
              noValidate
              onSubmit={(e) => {
                e.preventDefault();
                continueFrom("details");
              }}
            >
              <StepDetails
                details={draft.details}
                onChange={patchDetails}
                errors={errors}
                touched={touched}
                onTouch={(f) => setTouched((x) => ({ ...x, [f]: true }))}
                errorText={detailErrorText}
              />
              <button type="submit" hidden aria-hidden="true" tabIndex={-1} />
            </form>
          </>
        ) : null}

        {step === "review" ? (
          <>
            <StepHeading stepLabel={stepLabel} title={t("review.title")} intro={t("review.intro")} />
            <StepReview quote={quote} selection={selection} details={draft.details} onEdit={(s) => goTo(s)}>
              <div className="flex flex-col gap-4 rounded-xl border border-line bg-band p-5">
                <Turnstile active={mounted} onToken={setToken} locale={locale} action="order" />
                {offline ? (
                  <OfflineView
                    summary={orderSummaryText(quote, draft.details)}
                    onRetry={submit}
                    retrying={busy}
                  />
                ) : null}
                {failure === "conflict" ? (
                  <p role="alert" className="text-danger">
                    {t("errors.conflict")}
                  </p>
                ) : failure ? (
                  <FormFailure error={failure} />
                ) : null}
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
                  <Button
                    size="lg"
                    onClick={submit}
                    loading={busy}
                    className="hidden w-full sm:w-auto lg:inline-flex"
                  >
                    {busy ? t("review.submitting") : t("review.submit")}
                  </Button>
                  <p className="flex items-center gap-2 text-sm font-medium text-ink-2">
                    <LockIcon size={16} className="shrink-0 text-success" />
                    {t("review.reassure")}
                  </p>
                </div>
              </div>
            </StepReview>
          </>
        ) : null}

        {/* Desktop navigation. On phones the bottom bar holds the main action. */}
        <div className="mt-10 hidden items-center justify-between gap-4 border-t border-line pt-6 lg:flex">
          {index > 0 ? (
            <Button variant="ghost" onClick={() => goTo(STEPS[index - 1] as Step)}>
              <ArrowLeftIcon size={18} className="flip-rtl" />
              {t("nav.back")}
            </Button>
          ) : (
            <span />
          )}
          {step !== "review" ? (
            <Button size="lg" onClick={primary}>
              {nextLabel}
              <ArrowRightIcon size={18} className="flip-rtl" />
            </Button>
          ) : null}
        </div>
        {index > 0 ? (
          <Button
            variant="ghost"
            className="mt-8 self-start lg:hidden"
            onClick={() => goTo(STEPS[index - 1] as Step)}
          >
            <ArrowLeftIcon size={18} className="flip-rtl" />
            {t("nav.back")}
          </Button>
        ) : null}
      </div>

      <SummaryPanel quote={quote} ready={mounted} />
      <MobileBar
        quote={quote}
        ready={mounted}
        action={{
          label: step === "review" ? (busy ? t("review.submitting") : t("review.submit")) : t("nav.next"),
          onClick: primary,
          loading: busy,
        }}
      />
    </div>
  );
}
