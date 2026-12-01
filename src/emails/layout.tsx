import { Body, Button, Container, Head, Hr, Html, Preview, Section, Text } from "@react-email/components";
import type { ReactNode } from "react";
import { SITE } from "@/config/site";

/**
 * Branded wrapper for every email: near-black wordmark, one blue action, warm grey footer.
 * Inline styles only, because that's what email clients understand.
 */
const ink = "#141414";
const muted = "#4d4b46";
const line = "#e4e1d9";
const accent = "#2448ff";

export function EmailLayout({
  locale,
  preview,
  heading,
  children,
  action,
}: {
  locale: "en" | "ar";
  preview: string;
  heading: string;
  children: ReactNode;
  action?: { label: string; href: string };
}) {
  const rtl = locale === "ar";
  const font = rtl
    ? "'IBM Plex Sans Arabic', Tahoma, Arial, sans-serif"
    : "Inter, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif";
  return (
    <Html lang={locale} dir={rtl ? "rtl" : "ltr"}>
      <Head />
      <Preview>{preview}</Preview>
      <Body
        style={{ backgroundColor: "#f5f3ee", margin: 0, padding: "32px 12px", fontFamily: font, color: ink }}
      >
        <Container
          style={{
            maxWidth: 560,
            margin: "0 auto",
            backgroundColor: "#ffffff",
            borderRadius: 12,
            border: `1px solid ${line}`,
          }}
        >
          <Section style={{ padding: "22px 28px", borderBottom: `1px solid ${line}` }}>
            <Text style={{ margin: 0, fontSize: 17, fontWeight: 700, letterSpacing: "-0.02em" }} dir="ltr">
              <span style={{ color: accent }}>⌐</span> {SITE.name}
            </Text>
          </Section>
          <Section style={{ padding: "28px 28px 8px", textAlign: rtl ? "right" : "left" }}>
            <Text
              style={{
                margin: "0 0 16px",
                fontSize: 24,
                lineHeight: "30px",
                fontWeight: 700,
                letterSpacing: rtl ? 0 : "-0.02em",
              }}
            >
              {heading}
            </Text>
            {children}
            {action ? (
              <Button
                href={action.href}
                style={{
                  backgroundColor: accent,
                  color: "#ffffff",
                  borderRadius: 8,
                  padding: "14px 22px",
                  fontSize: 16,
                  fontWeight: 600,
                  display: "inline-block",
                  margin: "8px 0 20px",
                }}
              >
                {action.label}
              </Button>
            ) : null}
          </Section>
          <Hr style={{ borderColor: line, margin: 0 }} />
          <Section style={{ padding: "18px 28px", textAlign: rtl ? "right" : "left" }}>
            <Text style={{ margin: 0, fontSize: 13, lineHeight: "20px", color: muted }}>
              {SITE.name} · Discord: <span dir="ltr">{SITE.contact.discordUsername}</span> ·{" "}
              <span dir="ltr">{SITE.contact.email}</span>
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}

export function P({ children }: { children: ReactNode }) {
  return (
    <Text style={{ margin: "0 0 14px", fontSize: 16, lineHeight: "25px", color: "#2a2926" }}>{children}</Text>
  );
}

/** A simple two-column list of label / value rows. */
export function Rows({ rows }: { rows: [string, string][] }) {
  return (
    <Section style={{ margin: "4px 0 18px", border: `1px solid ${line}`, borderRadius: 8 }}>
      {rows.map(([label, value], i) => (
        <table
          key={label + value}
          width="100%"
          cellPadding={0}
          cellSpacing={0}
          role="presentation"
          style={{ borderTop: i === 0 ? "none" : `1px solid ${line}` }}
        >
          <tbody>
            <tr>
              <td style={{ padding: "10px 14px", fontSize: 14, color: muted }}>{label}</td>
              <td style={{ padding: "10px 14px", fontSize: 14, fontWeight: 600, textAlign: "end" }}>
                {value}
              </td>
            </tr>
          </tbody>
        </table>
      ))}
    </Section>
  );
}
