import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { OrderFlow } from "@/components/order/order-flow";
import { isStep } from "@/components/order/steps-def";
import { ClientMessages } from "@/components/site/client-messages";
import { RatesProvider } from "@/components/site/currency";
import { FocusHeader } from "@/components/site/focus-header";
import { routing } from "@/i18n/routing";
import { getRates } from "@/server/fx";

export const revalidate = 43200;
export const dynamicParams = false;

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    ["website", "extras", "details", "review", "sent"].map((step) => ({ locale, step })),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "order" });
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
    alternates: { canonical: locale === "ar" ? "/ar/order/website" : "/order/website" },
  };
}

export default async function OrderStepPage({
  params,
}: {
  params: Promise<{ locale: string; step: string }>;
}) {
  const { locale, step } = await params;
  if (!isStep(step)) notFound();
  setRequestLocale(locale);
  const [rates, t] = await Promise.all([getRates(), getTranslations("common")]);
  return (
    <RatesProvider rates={rates}>
      <FocusHeader backLabel={t("backToSite")} />
      <main id="main" tabIndex={-1} className="container-page py-10 outline-none sm:py-14">
        <ClientMessages namespaces={["common", "order", "contactFields"]}>
          <OrderFlow initialStep={step} />
        </ClientMessages>
      </main>
    </RatesProvider>
  );
}
