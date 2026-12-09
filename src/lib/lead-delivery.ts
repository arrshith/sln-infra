import { company, projects } from "./content";
import type { Enquiry } from "./enquiry";
import type { LeadOutcome } from "./leads";

/**
 * Where a validated lead is sent. Server-only: it reads secrets.
 *
 * Each channel is on when its environment variables are set, and a lead goes
 * to every channel that is on. It counts as delivered when at least one
 * channel accepts it.
 */
type Channel = (enquiry: Enquiry, outcome: LeadOutcome) => Promise<Response>;

function channels(): Record<string, Channel> {
  const env = process.env;
  const on: Record<string, Channel> = {};
  if (env.RESEND_API_KEY) on.email = email;
  if (env.ENQUIRY_WEBHOOK_URL && env.ENQUIRY_WEBHOOK_SECRET) on.webhook = webhook;
  return on;
}

/** False means the form should fall back to an email draft. */
export function deliveryConfigured(): boolean {
  return Object.keys(channels()).length > 0;
}

export async function deliverLead(
  enquiry: Enquiry,
  outcome: LeadOutcome,
): Promise<boolean> {
  const results = await Promise.allSettled(
    Object.entries(channels()).map(async ([name, send]) => {
      const response = await send(enquiry, outcome);
      if (!response.ok) {
        // Channel and status only; the route never logs personal data.
        console.error(`Lead delivery via ${name} failed: ${response.status}`);
        throw new Error(name);
      }
    }),
  );
  return results.some((r) => r.status === "fulfilled");
}

function projectName(enquiry: Enquiry): string {
  return (
    projects.find((p) => p.slug === enquiry.project)?.name ?? "Not specified"
  );
}

function summary(enquiry: Enquiry, outcome: LeadOutcome): string {
  return [
    `Name: ${enquiry.name}`,
    enquiry.company && `Firm: ${enquiry.company}`,
    `Phone: ${enquiry.phone}`,
    `Email: ${enquiry.email || "—"}`,
    `Project: ${projectName(enquiry)}`,
    `Form: ${outcome.lead.source}`,
    outcome.duplicate && "Repeat enquiry: matches an earlier lead.",
    enquiry.message && `\nMessage:\n${enquiry.message}`,
  ]
    .filter(Boolean)
    .join("\n");
}

const email: Channel = (enquiry, outcome) =>
  fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      // A retried submission is a new lead id, so this only stops a resend of
      // the same request, never a genuine second enquiry.
      "Idempotency-Key": outcome.lead.id,
    },
    body: JSON.stringify({
      from:
        process.env.RESEND_FROM || "SLN Infra Website <enquiries@slninfra.com>",
      to: [company.email],
      ...(enquiry.email ? { reply_to: [enquiry.email] } : {}),
      subject: `New enquiry — ${projectName(enquiry)} — ${enquiry.name}`,
      text: `A new enquiry came in through the website.\n\n${summary(enquiry, outcome)}\n\nReceived ${outcome.lead.createdAt}`,
    }),
    signal: AbortSignal.timeout(8000),
  });

const webhook: Channel = (enquiry, outcome) =>
  fetch(process.env.ENQUIRY_WEBHOOK_URL!, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.ENQUIRY_WEBHOOK_SECRET}`,
    },
    body: JSON.stringify({
      ...enquiry,
      receivedAt: outcome.lead.createdAt,
      source: "sln-infra-website",
      // Lead context, so the receiving system can file it the way the
      // dashboard does: which form, which project, and whether we already
      // hold an enquiry matching it.
      lead: {
        id: outcome.lead.id,
        formSource: outcome.lead.source,
        project: outcome.lead.project ?? null,
        duplicate: outcome.duplicate,
        persisted: outcome.persisted,
      },
    }),
    signal: AbortSignal.timeout(8000),
    redirect: "error",
  });
