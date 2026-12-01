"use client";

import { useLocale, useTranslations } from "next-intl";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Chip, ChipGroup } from "@/components/ui/choice";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { AlertIcon, CheckIcon } from "@/components/ui/icons";
import { WEBSITE_TYPES } from "@/config/pricing";
import { SITE } from "@/config/site";
import type { Channel } from "@/core/order-input";
import { track } from "@/lib/analytics";
import { postJson, type SubmitError } from "@/lib/submit";
import { ContactFields, contactError, useContactErrorText } from "./contact-fields";
import { Turnstile } from "./turnstile";

type Need = "new" | "redesign" | "unsure";
const TYPES = ["restaurant", "clinic", "salon", "gym", "shop", "other"] as const;

export function MockupForm() {
  const t = useTranslations("mockup");
  const tc = useTranslations("common");
  const tf = useTranslations("contactFields");
  const locale = useLocale() as "en" | "ar";
  const errText = useContactErrorText();

  const [name, setName] = useState("");
  const [business, setBusiness] = useState("");
  const [businessType, setBusinessType] = useState<(typeof TYPES)[number]>("restaurant");
  const [need, setNeed] = useState<Need>("new");
  const [plan, setPlan] = useState("");
  const [currentWebsite, setCurrentWebsite] = useState("");
  const [message, setMessage] = useState("");
  const [channel, setChannel] = useState<Channel>("discord");
  const [contact, setContact] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<SubmitError | null>(null);
  const [done, setDone] = useState<{ ref: string; channel: Channel } | null>(null);
  const [engaged, setEngaged] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const started = useRef<number>(Date.now());
  const formRef = useRef<HTMLFormElement>(null);

  const errors = {
    business: business.trim() ? null : tc("errorBusiness"),
    contact: errText(contactError(channel, contact)),
  };
  const show = (k: keyof typeof errors) => (touched[k] ? errors[k] : null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setTouched({ business: true, contact: true });
    if (errors.business || errors.contact) {
      formRef.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
      return;
    }
    setBusy(true);
    setFailure(null);
    const result = await postJson<{ ref: string }>("/api/mockups", {
      name,
      business,
      businessType,
      need,
      plan,
      currentWebsite,
      message,
      channel,
      contact,
      locale,
      bot: { website: honeypot, elapsedMs: Date.now() - started.current, turnstileToken: token ?? undefined },
    });
    setBusy(false);
    if (result.ok) {
      track("mockup_submitted");
      setDone({ ref: result.data.ref, channel });
    } else {
      setFailure(result.error);
    }
  }

  if (done) {
    return (
      <div
        role="status"
        className="flex flex-col gap-4 rounded-xl border border-line bg-surface p-6 shadow-2 sm:p-8"
      >
        <span className="grid size-11 place-items-center rounded-full bg-success-soft text-success">
          <CheckIcon size={22} strokeWidth={2.4} />
        </span>
        <h3 className="text-2xl">{t("successTitle", { ref: done.ref })}</h3>
        <p className="text-ink-2">
          {t("successText", {
            channel: tf(done.channel),
            days: SITE.mockupDays,
            hours: SITE.reply.hours,
            replyDays: SITE.reply.days[locale],
          })}
        </p>
        <Button
          variant="secondary"
          className="self-start"
          onClick={() => {
            setDone(null);
            setBusiness("");
            setMessage("");
            setTouched({});
          }}
        >
          {t("successAnother")}
        </Button>
      </div>
    );
  }

  return (
    <form
      ref={formRef}
      onSubmit={onSubmit}
      onFocusCapture={() => setEngaged(true)}
      noValidate
      className="flex flex-col gap-5 rounded-xl border border-line bg-surface p-5 shadow-2 sm:p-8"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label={t("name")} optionalLabel={tc("optional")}>
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="name"
            enterKeyHint="next"
          />
        </Field>
        <Field label={t("business")} required error={show("business")}>
          <Input
            value={business}
            onChange={(e) => setBusiness(e.target.value)}
            onBlur={() => setTouched((x) => ({ ...x, business: true }))}
            autoComplete="organization"
            enterKeyHint="next"
          />
        </Field>
      </div>
      <Field label={t("businessType")}>
        <Select
          value={businessType}
          onChange={(e) => setBusinessType(e.target.value as (typeof TYPES)[number])}
        >
          {TYPES.map((k) => (
            <option key={k} value={k}>
              {t(`types.${k}`)}
            </option>
          ))}
        </Select>
      </Field>
      <fieldset className="flex flex-col">
        <legend className="mb-2.5 text-sm font-semibold">{t("need")}</legend>
        <ChipGroup value={need} onValueChange={(v) => setNeed(v as Need)} aria-label={t("need")}>
          {(["new", "redesign", "unsure"] as const).map((k) => (
            <Chip key={k} value={k}>
              {t(`needs.${k}`)}
            </Chip>
          ))}
        </ChipGroup>
      </fieldset>
      <Field label={t("plan")} optionalLabel={tc("optional")}>
        <Select value={plan} onChange={(e) => setPlan(e.target.value)}>
          <option value="">{t("planUnsure")}</option>
          {WEBSITE_TYPES.map((w) => (
            <option key={w.id} value={w.id}>
              {w.name[locale]}
            </option>
          ))}
        </Select>
      </Field>
      <Field label={t("currentWebsite")} hint={t("currentWebsiteHint")} optionalLabel={tc("optional")}>
        <Input
          value={currentWebsite}
          onChange={(e) => setCurrentWebsite(e.target.value)}
          type="url"
          inputMode="url"
          autoComplete="url"
          autoCapitalize="none"
          spellCheck={false}
          dir="ltr"
          className="rtl:text-end"
          placeholder="instagram.com/yourbusiness"
          enterKeyHint="next"
        />
      </Field>
      <Field label={t("message")} optionalLabel={tc("optional")}>
        <Textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={t("messagePlaceholder")}
        />
      </Field>
      <ContactFields
        idPrefix="mk"
        channel={channel}
        onChannel={setChannel}
        contact={contact}
        onContact={setContact}
        onBlur={() => setTouched((x) => ({ ...x, contact: true }))}
        error={show("contact")}
        enterKeyHint="send"
      />

      {/* Spam trap: hidden from people and screen readers, bots fill it in. */}
      <div aria-hidden="true" className="absolute -start-[9999px] h-px w-px overflow-hidden">
        <label>
          Website
          <input
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
            name="website"
          />
        </label>
      </div>

      <Turnstile active={engaged} onToken={setToken} locale={locale} action="mockup" />

      {failure ? <FormFailure error={failure} /> : null}

      <div className="flex flex-col gap-3 border-t border-line pt-5">
        <Button type="submit" size="lg" loading={busy} className="w-full sm:w-auto sm:self-start">
          {busy ? t("submitting") : t("submit")}
        </Button>
        <p className="text-sm text-ink-3">{t("reassure")}</p>
      </div>
    </form>
  );
}

export function FormFailure({ error }: { error: SubmitError }) {
  const tc = useTranslations("common");
  const text =
    error.kind === "network"
      ? tc("errorNetwork")
      : error.kind === "rate_limited"
        ? tc("errorRateLimit")
        : error.kind === "bot"
          ? tc("errorBot")
          : error.kind === "validation"
            ? (Object.values(error.fields)[0] ?? tc("errorRequired"))
            : tc("errorServer", { discord: SITE.contact.discordUsername });
  return (
    <div
      role="alert"
      className="flex items-start gap-3 rounded-md border border-danger/30 bg-danger-soft p-4 text-sm text-ink"
    >
      <AlertIcon size={18} className="mt-0.5 shrink-0 text-danger" />
      <p>{text}</p>
    </div>
  );
}
