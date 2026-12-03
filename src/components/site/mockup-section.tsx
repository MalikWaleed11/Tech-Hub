import { getLocale, getTranslations } from "next-intl/server";
import { SITE } from "@/config/site";
import type { Locale } from "@/i18n/routing";
import { uploadsEnabled } from "@/server/uploads";
import { ClientMessages } from "./client-messages";
import { MockupForm } from "./mockup-form";

export async function MockupSection() {
  const t = await getTranslations("mockup");
  const tf = await getTranslations("footer");
  const locale = (await getLocale()) as Locale;
  return (
    <section id="mockup" aria-labelledby="mockup-title" className="section border-t border-line">
      <div className="container-page grid gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
        <div className="flex flex-col gap-6 lg:sticky lg:top-[calc(var(--header-h)+32px)] lg:self-start">
          <p className="eyebrow">{t("eyebrow")}</p>
          <h2 id="mockup-title" className="title-reveal max-w-[20ch] text-4xl font-light leading-[1.05]">
            {t("title")}
          </h2>
          <p className="max-w-[46ch] text-lg leading-relaxed text-ink-2">
            {t("intro", { days: SITE.mockupDays })}
          </p>
          <ul className="flex flex-col gap-4">
            {(["bullet1", "bullet2", "bullet3"] as const).map((k) => (
              <li key={k} className="flex gap-4">
                <span aria-hidden="true" className="w-px shrink-0 bg-ink/15" />
                <span className="text-ink-2">{t(k)}</span>
              </li>
            ))}
          </ul>
          <p className="text-sm text-ink-2">
            {t("direct")} {tf("discord")}:{" "}
            <a
              href={SITE.contact.discordUrl}
              className="font-medium text-ink underline decoration-ink/30 underline-offset-4 hover:decoration-ink"
              rel="noopener"
              target="_blank"
              dir="ltr"
            >
              {SITE.contact.discordUsername}
            </a>
            {" · "}
            {tf("email")}:{" "}
            <a
              href={`mailto:${SITE.contact.email}`}
              className="font-medium text-ink underline decoration-ink/30 underline-offset-4 hover:decoration-ink"
              dir="ltr"
            >
              {SITE.contact.email}
            </a>
          </p>
          <p className="text-sm text-ink-3">
            {tf("replies", { hours: SITE.reply.hours, days: SITE.reply.days[locale] })}
          </p>
        </div>
        <ClientMessages namespaces={["common", "mockup", "contactFields"]}>
          <MockupForm uploads={uploadsEnabled()} />
        </ClientMessages>
      </div>
    </section>
  );
}
