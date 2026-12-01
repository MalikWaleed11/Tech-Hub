"use client";

import { useLocale, useTranslations } from "next-intl";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { AlertIcon, CheckIcon, CloseIcon, FileIcon, UploadIcon } from "@/components/ui/icons";
import { Chip, ChipGroup } from "@/components/ui/radio";
import { WEBSITE_TYPES } from "@/config/pricing";
import { SITE } from "@/config/site";
import type { Channel } from "@/core/contact";
import {
  MAX_FILES_PER_MOCKUP,
  MAX_UPLOAD_BYTES,
  MAX_UPLOAD_MB,
  safeFileName,
  UPLOAD_TYPES,
} from "@/core/upload-limits";
import { track } from "@/lib/analytics";
import { postJson, type SubmitError } from "@/lib/submit";
import { ContactFields, contactError, useContactErrorText } from "./contact-fields";
import { Turnstile } from "./turnstile";

type Need = "new" | "redesign" | "unsure";
const TYPES = ["restaurant", "clinic", "salon", "gym", "shop", "other"] as const;

type Grant = { id: string; expires: number; sig: string };
type FileReport = { sent: number; failed: string[] };

/** Sends each file straight to private storage, then confirms it so it shows on the lead in the admin. */
async function sendFiles(files: File[], grant: Grant): Promise<FileReport> {
  const { upload } = await import("@vercel/blob/client");
  const report: FileReport = { sent: 0, failed: [] };
  for (const file of files) {
    try {
      const blob = await upload(`mockups/${grant.id}/${safeFileName(file.name)}`, file, {
        access: "private",
        handleUploadUrl: "/api/mockups/upload",
        clientPayload: JSON.stringify(grant),
        contentType: file.type,
      });
      const r = await postJson("/api/mockups/files", { grant, pathname: blob.pathname, name: file.name });
      if (r.ok) report.sent += 1;
      else report.failed.push(file.name);
    } catch {
      report.failed.push(file.name);
    }
  }
  return report;
}

export function MockupForm({ uploads = false }: { uploads?: boolean }) {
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
  const [done, setDone] = useState<{ ref: string; channel: Channel; files: FileReport | null } | null>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [fileNote, setFileNote] = useState<string | null>(null);
  const [sendingFiles, setSendingFiles] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const [engaged, setEngaged] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const started = useRef<number>(Date.now());
  const formRef = useRef<HTMLFormElement>(null);

  const errors = {
    business: business.trim() ? null : tc("errorBusiness"),
    contact: errText(contactError(channel, contact)),
  };
  const show = (k: keyof typeof errors) => (touched[k] ? errors[k] : null);

  function addFiles(list: FileList | null) {
    if (!list?.length) return;
    const next = [...files];
    let note: string | null = null;
    for (const file of Array.from(list)) {
      if (!UPLOAD_TYPES.includes(file.type)) note = t("filesType", { name: file.name });
      else if (file.size > MAX_UPLOAD_BYTES) note = t("filesTooBig", { name: file.name, mb: MAX_UPLOAD_MB });
      else if (next.length >= MAX_FILES_PER_MOCKUP) note = t("filesTooMany", { count: MAX_FILES_PER_MOCKUP });
      else if (!next.some((f) => f.name === file.name && f.size === file.size)) next.push(file);
    }
    setFiles(next);
    setFileNote(note);
    if (fileInput.current) fileInput.current.value = "";
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setTouched({ business: true, contact: true });
    if (errors.business || errors.contact) {
      formRef.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
      return;
    }
    setBusy(true);
    setFailure(null);
    const result = await postJson<{ ref: string; upload?: Grant | null }>("/api/mockups", {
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
    if (result.ok) {
      track("mockup_submitted");
      // The request is already saved. Files go afterwards, and a failed file never undoes the request.
      let report: FileReport | null = null;
      const grant = result.data.upload;
      if (files.length && grant) {
        setSendingFiles(true);
        report = await sendFiles(files, grant);
        setSendingFiles(false);
      } else if (files.length) {
        report = { sent: 0, failed: files.map((f) => f.name) };
      }
      setBusy(false);
      setFiles([]);
      setDone({ ref: result.data.ref, channel, files: report });
    } else {
      setBusy(false);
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
        {done.files?.sent ? <p className="text-ink-2">{t("filesSent", { count: done.files.sent })}</p> : null}
        {done.files?.failed.length ? (
          <p className="flex items-start gap-2 rounded-md bg-warning-soft p-3 text-sm">
            <AlertIcon size={18} className="mt-0.5 shrink-0" />
            {t("filesFailed", { names: done.files.failed.join(", "), channel: tf(done.channel) })}
          </p>
        ) : null}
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
      {uploads ? (
        <fieldset className="flex flex-col gap-2.5">
          <legend className="text-sm font-semibold">
            {t("filesLabel")} <span className="font-normal text-ink-3">{tc("optional")}</span>
          </legend>
          <p id="mk-files-hint" className="-mt-1 text-sm text-ink-3">
            {t("filesHint", { count: MAX_FILES_PER_MOCKUP, mb: MAX_UPLOAD_MB })}
          </p>
          <input
            ref={fileInput}
            id="mk-files"
            type="file"
            multiple
            tabIndex={-1}
            accept={UPLOAD_TYPES.join(",")}
            className="sr-only"
            aria-hidden="true"
            onChange={(e) => addFiles(e.target.files)}
          />
          {files.length ? (
            <ul className="flex flex-col divide-y divide-line rounded-md border border-line">
              {files.map((f) => (
                <li
                  key={`${f.name}-${f.size}`}
                  className="flex min-h-12 items-center gap-3 ps-3 pe-1 text-sm"
                >
                  <FileIcon size={17} className="shrink-0 text-ink-3" />
                  <span className="min-w-0 flex-1 truncate" dir="auto">
                    {f.name}
                  </span>
                  <span className="num shrink-0 text-ink-3" dir="ltr">
                    {Math.max(1, Math.round(f.size / 1024))} KB
                  </span>
                  <button
                    type="button"
                    aria-label={t("filesRemove", { name: f.name })}
                    onClick={() => setFiles((x) => x.filter((y) => y !== f))}
                    className="grid size-11 shrink-0 place-items-center rounded-md text-ink-2 hover:bg-ink/[0.06] hover:text-ink"
                  >
                    <CloseIcon size={17} />
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
          {files.length < MAX_FILES_PER_MOCKUP ? (
            <Button
              type="button"
              variant="secondary"
              className="self-start"
              aria-describedby="mk-files-hint"
              onClick={() => fileInput.current?.click()}
            >
              <UploadIcon size={18} />
              {t("filesChoose")}
            </Button>
          ) : null}
          <p aria-live="polite" className="text-sm text-warning empty:hidden">
            {fileNote}
          </p>
        </fieldset>
      ) : null}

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
          {sendingFiles ? t("filesSending") : busy ? t("submitting") : t("submit")}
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
