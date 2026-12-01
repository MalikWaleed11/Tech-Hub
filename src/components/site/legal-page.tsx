import { DEPOSIT_PERCENT } from "@/config/pricing";
import { SITE } from "@/config/site";
import type { LegalDoc } from "@/content/legal";
import { SiteFooter } from "./footer";
import { SiteHeader } from "./header";

function fill(text: string, locale: "en" | "ar") {
  const values: Record<string, string> = {
    location: SITE.location[locale],
    email: SITE.contact.email,
    discord: SITE.contact.discordUsername,
    closedMonths: String(SITE.retention.closedOrdersMonths),
    leadMonths: String(SITE.retention.mockupLeadsMonths),
    paidYears: String(SITE.retention.paidOrdersYears),
    deposit: String(DEPOSIT_PERCENT),
    designRounds: String(SITE.revisions.design),
    buildRounds: String(SITE.revisions.build),
    updated: new Intl.DateTimeFormat(locale === "ar" ? "ar-u-nu-latn" : "en-GB", {
      dateStyle: "long",
    }).format(new Date(SITE.legalUpdated)),
  };
  return text.replace(/\{(\w+)\}/g, (_, k: string) => values[k] ?? `{${k}}`);
}

export function LegalPage({ doc, locale }: { doc: LegalDoc; locale: "en" | "ar" }) {
  return (
    <>
      <SiteHeader onHome={false} />
      <main id="main" tabIndex={-1} className="container-page max-w-3xl py-14 outline-none sm:py-20">
        <h1 className="text-4xl">{doc.title}</h1>
        <p className="mt-5 text-lg text-ink-2">{fill(doc.intro, locale)}</p>
        <div className="mt-12 flex flex-col gap-10">
          {doc.sections.map((s) => (
            <section key={s.heading} className="flex flex-col gap-3">
              <h2 className="text-2xl">{s.heading}</h2>
              {s.body.map((p) => (
                <p key={p.slice(0, 40)} className="text-ink-2">
                  {fill(p, locale)}
                </p>
              ))}
            </section>
          ))}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
