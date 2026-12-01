"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, Input, Textarea } from "@/components/ui/field";
import { CheckIcon, FileIcon, UploadIcon } from "@/components/ui/icons";
import { Chip, ChipGroup } from "@/components/ui/radio";
import { toast } from "@/components/ui/toast-store";
import { postJson } from "@/lib/submit";

/* ---------- Approve the first design ---------- */

export function DesignApprove({ token }: { token: string }) {
  const t = useTranslations("status");
  const tc = useTranslations("common");
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <Button
      loading={busy}
      onClick={async () => {
        setBusy(true);
        const r = await postJson(`/api/status/${token}/design`, {});
        setBusy(false);
        if (r.ok) {
          toast({ title: t("designApproveConfirm"), tone: "success" });
          router.refresh();
        } else {
          toast({ title: tc("errorServer", { discord: "" }).replace(": .", "."), tone: "danger" });
        }
      }}
    >
      <CheckIcon size={18} />
      {busy ? t("designApproving") : t("designApprove")}
    </Button>
  );
}

/* ---------- Upload logo and photos (private Vercel Blob storage) ---------- */

const TYPES = ["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif", "application/pdf"];
const MAX = 10 * 1024 * 1024;

export function FileUpload({ token, orderId }: { token: string; orderId: string }) {
  const t = useTranslations("status");
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<string | null>(null);

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    const { upload } = await import("@vercel/blob/client");
    for (const file of Array.from(files)) {
      if (!TYPES.includes(file.type)) {
        toast({ title: t("uploadFailed", { name: file.name, reason: t("uploadType") }), tone: "danger" });
        continue;
      }
      if (file.size > MAX) {
        toast({ title: t("uploadFailed", { name: file.name, reason: t("uploadTooBig") }), tone: "danger" });
        continue;
      }
      setProgress(t("uploading", { name: file.name }));
      try {
        const safe = file.name.replace(/[^\w.-]+/g, "-").slice(-80);
        const blob = await upload(`orders/${orderId}/${safe}`, file, {
          access: "private",
          handleUploadUrl: `/api/status/${token}/upload`,
          contentType: file.type,
        });
        await postJson(`/api/status/${token}/files`, { pathname: blob.pathname, name: file.name });
        toast({ title: t("uploaded", { name: file.name }), tone: "success" });
      } catch (err) {
        toast({
          title: t("uploadFailed", { name: file.name, reason: err instanceof Error ? err.message : "" }),
          tone: "danger",
        });
      }
    }
    setProgress(null);
    if (input.current) input.current.value = "";
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-2">
      <input
        ref={input}
        id="file-input"
        type="file"
        multiple
        accept={TYPES.join(",")}
        className="sr-only"
        onChange={(e) => onFiles(e.target.files)}
      />
      <Button
        variant="secondary"
        className="self-start"
        loading={progress !== null}
        onClick={() => input.current?.click()}
      >
        <UploadIcon size={18} />
        {t("upload")}
      </Button>
      <p aria-live="polite" className="min-h-5 text-sm text-ink-3">
        {progress}
      </p>
    </div>
  );
}

export function FileList({ files, empty }: { files: { id: string; name: string | null }[]; empty: string }) {
  if (files.length === 0) return <p className="text-sm text-ink-3">{empty}</p>;
  return (
    <ul className="flex flex-col gap-2">
      {files.map((f) => (
        <li key={f.id} className="flex items-center gap-2 text-sm">
          <FileIcon size={16} className="text-ink-3" />
          <span className="truncate">{f.name ?? "file"}</span>
        </li>
      ))}
    </ul>
  );
}

/* ---------- Leave a review ---------- */

export function ReviewForm({ token }: { token: string }) {
  const t = useTranslations("status");
  const tc = useTranslations("common");
  const [rating, setRating] = useState("5");
  const [body, setBody] = useState("");
  const [name, setName] = useState("");
  const [business, setBusiness] = useState("");
  const [permission, setPermission] = useState(true);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (done)
    return (
      <p role="status" className="font-semibold text-success">
        {t("reviewThanks")}
      </p>
    );

  return (
    <form
      noValidate
      className="flex flex-col gap-5"
      onSubmit={async (e) => {
        e.preventDefault();
        if (body.trim().length < 10 || !name.trim()) {
          setError(tc("errorRequired"));
          return;
        }
        setBusy(true);
        const r = await postJson(`/api/status/${token}/review`, {
          rating: Number(rating),
          body,
          displayName: name,
          businessLabel: business,
          permission,
        });
        setBusy(false);
        if (r.ok) setDone(true);
        else setError(tc("errorServer", { discord: "" }));
      }}
    >
      <fieldset>
        <legend className="mb-2.5 text-sm font-semibold">{t("reviewRating")}</legend>
        <ChipGroup value={rating} onValueChange={setRating} aria-label={t("reviewRating")}>
          {["5", "4", "3", "2", "1"].map((r) => (
            <Chip key={r} value={r} aria-label={`${r} / 5`}>
              {"★".repeat(Number(r))}
            </Chip>
          ))}
        </ChipGroup>
      </fieldset>
      <Field label={t("reviewBody")} required error={error}>
        <Textarea value={body} onChange={(e) => setBody(e.target.value)} maxLength={1500} />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label={t("reviewName")} required>
          <Input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" maxLength={80} />
        </Field>
        <Field label={t("reviewBusiness")} optionalLabel={tc("optional")}>
          <Input
            value={business}
            onChange={(e) => setBusiness(e.target.value)}
            autoComplete="organization"
            maxLength={120}
          />
        </Field>
      </div>
      <Checkbox
        id="review-permission"
        checked={permission}
        onCheckedChange={(v) => setPermission(v === true)}
        label={t("reviewPermission")}
      />
      <Button type="submit" loading={busy} className="self-start">
        {t("reviewSubmit")}
      </Button>
    </form>
  );
}
