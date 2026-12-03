import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ArSuggest } from "@/components/site/ar-suggest";
import { RatesProvider } from "@/components/site/currency";
import { SiteFooter } from "@/components/site/footer";
import { SiteHeader } from "@/components/site/header";
import { Hero } from "@/components/site/hero";
import { Marquee } from "@/components/site/marquee";
import { MobileCta } from "@/components/site/mobile-cta";
import { MockupSection } from "@/components/site/mockup-section";
import { Prices } from "@/components/site/prices";
import { About, Closer, Faq, Process, Promises, Reviews, Work } from "@/components/site/sections";
import { WEBSITE_TYPES } from "@/config/pricing";
import { SITE } from "@/config/site";
import { formatUsd } from "@/core/money";
import type { Locale } from "@/i18n/routing";
import { alternates, openGraph, SITE_URL } from "@/lib/seo";
import { getRates } from "@/server/fx";
import { getPublicReviews } from "@/server/reviews";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  return { alternates: alternates(locale, "/"), openGraph: openGraph(locale, t("title"), t("description")) };
}

/** Structured data so search engines understand who I am, what I offer and at what price. */
function jsonLd(locale: Locale, description: string): string {
  const prices = WEBSITE_TYPES.map((w) => w.price);
  const data = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "@id": `${SITE_URL}/#business`,
    name: SITE.name,
    url: `${SITE_URL}${locale === "ar" ? "/ar" : "/"}`,
    description,
    image: `${SITE_URL}/opengraph-image`,
    email: SITE.contact.email,
    priceRange: `$${Math.min(...prices)}–$${Math.max(...prices)}`,
    currenciesAccepted: "USD",
    paymentAccepted: "PayPal",
    areaServed: "Worldwide",
    address: { "@type": "PostalAddress", addressCountry: "SA" },
    knowsLanguage: ["en", "ar"],
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: locale === "ar" ? "مواقع الويب" : "Websites",
      itemListElement: WEBSITE_TYPES.map((w) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Service", name: w.name[locale], description: w.description[locale] },
        priceSpecification: { "@type": "PriceSpecification", minPrice: w.price, priceCurrency: "USD" },
      })),
    },
  };
  // Escape "<" so the JSON can never close the script tag early.
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

// Rebuilt at most twice a day for fresh exchange rates, and on demand when a review is approved.
export const revalidate = 43200;

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = (await params) as { locale: Locale };
  setRequestLocale(locale);
  const [rates, reviews, t] = await Promise.all([getRates(), getPublicReviews(), getTranslations()]);
  const cheapest = Math.min(...WEBSITE_TYPES.map((w) => w.price)) * 100;

  return (
    <RatesProvider rates={rates}>
      <script
        type="application/ld+json"
        // biome-ignore lint/security/noDangerouslySetInnerHtml: JSON-LD built from our own config, with "<" escaped
        dangerouslySetInnerHTML={{ __html: jsonLd(locale, t("meta.description")) }}
      />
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
        <Marquee />
        <About />
        <Work />
        <Prices rates={rates} />
        <Process />
        <Promises />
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
