import { redirect } from "@/i18n/navigation";

export default async function OrderIndex({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  redirect({ href: "/order/website", locale });
}
