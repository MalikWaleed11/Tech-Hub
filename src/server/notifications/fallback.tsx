import "server-only";
import { SITE } from "@/config/site";
import { EmailLayout, P } from "@/emails/layout";
import { randomRef } from "../crypto";
import { log } from "../log";
import { sendDiscord, sendEmail } from "./index";

/**
 * When the database can't save an order, the order still reaches you: it goes straight to Discord and email,
 * marked NOT SAVED, with the full request attached so you can re-import it from the admin.
 * Returns the fallback reference, or null if neither channel worked (the client is then told to send it by hand).
 */
export async function deliverWithoutDatabase(
  kind: "order" | "mockup",
  payload: unknown,
  summary: string,
): Promise<string | null> {
  const ref = randomRef("CS").replace("CS-", "FB-");
  const blob = JSON.stringify({ kind, ref, receivedAt: new Date().toISOString(), payload });
  const title = `⚠ ${kind === "order" ? "Order" : "Mockup request"} ${ref} NOT SAVED (database unavailable)`;
  const results = await Promise.allSettled([
    sendDiscord({
      content: `${title}\nRe-import it in the admin (Data → Import) once the database is back.`,
      embeds: [
        { title: "Summary", description: summary.slice(0, 3900), color: 0xb3261e },
        { title: "Import data", description: `\`\`\`json\n${blob.slice(0, 3800)}\n\`\`\``, color: 0xb3261e },
      ],
    }),
    sendEmail({
      to: SITE.ownerEmail,
      subject: title,
      react: (
        <EmailLayout locale="en" preview={title} heading={title}>
          <P>
            The database was unavailable, so this came straight to you. Paste the import data into Admin →
            Data → Import once it&apos;s back.
          </P>
          <pre style={{ whiteSpace: "pre-wrap", fontSize: 13 }}>{summary}</pre>
          <pre style={{ whiteSpace: "pre-wrap", fontSize: 11, color: "#4d4b46" }}>{blob}</pre>
        </EmailLayout>
      ),
    }),
  ]);
  const delivered = results.some((r) => r.status === "fulfilled");
  log.error("order fallback used", undefined, { ref, delivered, kind });
  return delivered ? ref : null;
}
