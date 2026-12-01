import { getTranslations, setRequestLocale } from "next-intl/server";
import { ArSuggest } from "@/components/site/ar-suggest";
import { RatesProvider } from "@/components/site/currency";
import { SiteFooter } from "@/components/site/footer";
import { SiteHeader } from "@/components/site/header";
import { Hero } from "@/components/site/hero";
import { MobileCta } from "@/components/site/mobile-cta";
import { MockupSection } from "@/components/site/mockup-section";
import { Prices } from "@/components/site/prices";
import { About, Closer, Faq, Process, Promises, Reviews, Work } from "@/components/site/sections";
import { WEBSITE_TYPES } from "@/config/pricing";
import { formatUsd } from "@/core/money";
import type { Locale } from "@/i18n/routing";
import { getRates } from "@/server/fx";
import { getPublicReviews } from "@/server/reviews";

// Rebuilt at most twice a day for fresh exchange rates, and on demand when a review is approved.
export const revalidate = 43200;

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = (await params) as { locale: Locale };
  setRequestLocale(locale);
  const [rates, reviews, t] = await Promise.all([getRates(), getPublicReviews(), getTranslations()]);
  const cheapest = Math.min(...WEBSITE_TYPES.map((w) => w.price)) * 100;

  return (
    <RatesProvider rates={rates}>
      {locale === "en" ? (
        <ArSuggest
          text={t("common.arSuggest")}
          cta={t("common.arSuggestCta")}
          dismiss={t("common.dismiss")}
        />
      ) : null}
      <SiteHeader />
      <main id="main" tabIndex={-1} className="outline-none">
        <Hero />
        <Promises />
        <Work />
        <Prices rates={rates} />
        <Process />
        <About />
        <Reviews reviews={reviews} />
        <MockupSection />
        <Faq />
        <Closer />
      </main>
      <SiteFooter />
      <MobileCta
        label={t("mobileCta.label")}
        from={t("mobileCta.from", { price: formatUsd(cheapest, locale) })}
      />
    </RatesProvider>
  );
}
