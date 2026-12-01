"use client";

import { useTranslations } from "next-intl";
import { Chip, ChipGroup } from "@/components/ui/choice";
import { Field, Input } from "@/components/ui/field";
import { type Channel, type ContactError, normalizeContact } from "@/core/order-input";

/** Error message key for a contact value, or null when it's fine. */
export function contactError(channel: Channel, value: string): ContactError | null {
  const r = normalizeContact(channel, value);
  return "error" in r ? r.error : null;
}

export function useContactErrorText() {
  const t = useTranslations("common");
  return (e: ContactError | null) =>
    e === null
      ? null
      : e === "required"
        ? t("errorRequired")
        : e === "discord"
          ? t("errorDiscord")
          : e === "whatsapp"
            ? t("errorWhatsapp")
            : t("errorEmail");
}

const inputProps: Record<Channel, Partial<React.InputHTMLAttributes<HTMLInputElement>>> = {
  discord: {
    type: "text",
    inputMode: "text",
    autoComplete: "off",
    autoCapitalize: "none",
    spellCheck: false,
  },
  whatsapp: { type: "tel", inputMode: "tel", autoComplete: "tel" },
  email: {
    type: "email",
    inputMode: "email",
    autoComplete: "email",
    autoCapitalize: "none",
    spellCheck: false,
  },
};

/** "Where should I reply?" chips plus the matching input, with the right keyboard on phones. */
export function ContactFields({
  idPrefix,
  channel,
  onChannel,
  contact,
  onContact,
  onBlur,
  error,
  enterKeyHint = "next",
}: {
  idPrefix: string;
  channel: Channel;
  onChannel: (c: Channel) => void;
  contact: string;
  onContact: (v: string) => void;
  onBlur: () => void;
  error: string | null;
  enterKeyHint?: React.InputHTMLAttributes<HTMLInputElement>["enterKeyHint"];
}) {
  const t = useTranslations("contactFields");
  return (
    <>
      <fieldset className="flex flex-col gap-2.5">
        <legend className="mb-2.5 text-sm font-semibold">{t("replyVia")}</legend>
        <ChipGroup value={channel} onValueChange={(v) => onChannel(v as Channel)} aria-label={t("replyVia")}>
          {(["discord", "whatsapp", "email"] as const).map((c) => (
            <Chip key={c} value={c} id={`${idPrefix}-via-${c}`}>
              {t(c)}
            </Chip>
          ))}
        </ChipGroup>
      </fieldset>
      <Field
        id={`${idPrefix}-contact`}
        label={t(`${channel}Label`)}
        hint={channel === "whatsapp" ? t("whatsappHint") : undefined}
        error={error}
        required
      >
        <Input
          key={channel}
          {...inputProps[channel]}
          dir="ltr"
          className="text-start rtl:text-end"
          value={contact}
          onChange={(e) => onContact(e.target.value)}
          onBlur={onBlur}
          placeholder={t(`${channel}Placeholder`)}
          enterKeyHint={enterKeyHint}
        />
      </Field>
    </>
  );
}
