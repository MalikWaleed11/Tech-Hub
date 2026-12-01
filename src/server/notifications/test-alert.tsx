import "server-only";
import { SITE } from "@/config/site";
import { EmailLayout, P } from "@/emails/layout";
import { sendDiscord, sendEmail } from "./index";

/** Sends one Discord alert and one email to you, and reports what happened to each. */
export async function sendTestAlerts(): Promise<{ discord: string; email: string }> {
  const [d, e] = await Promise.allSettled([
    sendDiscord({
      embeds: [{ title: "Test alert from your admin", description: "Discord alerts work.", color: 0x2448ff }],
    }),
    sendEmail({
      to: SITE.ownerEmail,
      subject: "Test alert from your admin",
      react: (
        <EmailLayout locale="en" preview="Email alerts work" heading="Email alerts work.">
          <P>If you can read this, order alerts will reach your inbox.</P>
        </EmailLayout>
      ),
    }),
  ]);
  const fmt = (r: PromiseSettledResult<void>) =>
    r.status === "fulfilled" ? "sent" : `failed (${(r.reason as Error)?.message ?? "unknown"})`;
  return { discord: fmt(d), email: fmt(e) };
}
