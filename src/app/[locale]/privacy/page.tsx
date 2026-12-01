import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { LegalPage } from "@/components/site/legal-page";
import { PRIVACY } from "@/content/legal";
import { alternates } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const doc = PRIVACY[locale === "ar" ? "ar" : "en"];
  return {
    title: doc.title,
    description: doc.intro.slice(0, 155),
    alternates: alternates(locale, "/privacy"),
  };
}

export default async function PrivacyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const l = locale === "ar" ? "ar" : "en";
  return <LegalPage doc={PRIVACY[l]} locale={l} />;
}
