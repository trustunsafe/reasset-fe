import "server-only";
import { brand, fmtPhone } from "./brand";

type Mail = { to: string[]; subject: string; html: string; text: string; replyTo?: string };

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export const teamRecipients = () =>
  (process.env.TEAM_NOTIFY_EMAILS ?? "").split(",").map((s) => s.trim()).filter(Boolean);

/** Sends via the ZeptoMail HTTP API. Without ZEPTOMAIL_TOKEN it only logs (no PII). */
async function send(mail: Mail) {
  const token = process.env.ZEPTOMAIL_TOKEN;
  if (!mail.to.length) return;
  if (!token) {
    console.info(`[email] ZEPTOMAIL_TOKEN not set; skipped "${mail.subject.replace(/:.*/, "")}"`);
    return;
  }
  const res = await fetch(process.env.ZEPTOMAIL_API_URL ?? "https://api.zeptomail.in/v1.1/email", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      Authorization: token.startsWith("Zoho-") ? token : `Zoho-enczapikey ${token}`,
    },
    body: JSON.stringify({
      from: { address: process.env.MAIL_FROM ?? brand.email, name: brand.name },
      to: mail.to.map((address) => ({ email_address: { address } })),
      ...(mail.replyTo && { reply_to: [{ address: mail.replyTo }] }),
      subject: mail.subject,
      htmlbody: mail.html,
      textbody: mail.text,
    }),
  });
  if (!res.ok) throw new Error(`ZeptoMail ${res.status}: ${(await res.text()).slice(0, 300)}`);
}

/**
 * Notifications must never fail a submission: called from after(), retried with backoff, then logged.
 * ponytail: in-process retry only; move to a durable queue (Inngest/QStash/pg-boss) if mail outages start losing notifications.
 */
export async function sendWithRetry(label: string, mail: Mail, attempts = 3) {
  for (let i = 1; i <= attempts; i++) {
    try {
      return await send(mail);
    } catch (e) {
      console.error(`[email] ${label} attempt ${i}/${attempts} failed:`, (e as Error).message);
      if (i < attempts) await new Promise((r) => setTimeout(r, 1000 * 3 ** (i - 1)));
    }
  }
}

const c = brand.colors;
const layout = (body: string) => `<!doctype html><html><body style="margin:0;padding:24px;background:#ffffff;font-family:Arial,Helvetica,sans-serif;color:${c.navy}">
<div style="max-width:560px;margin:0 auto">
<div style="margin-bottom:24px"><div style="font-weight:800;font-size:24px;letter-spacing:0.02em;color:${c.navy}">RE<span style="color:${c.gold}">A</span>SSET</div><div style="font-weight:600;font-size:10px;letter-spacing:0.2em;color:${c.navy};margin-top:4px"><span style="color:${c.gold}">—</span> BANK AUCTIONS · PROPERTY ADVISORS <span style="color:${c.gold}">—</span></div></div>
${body}
<p style="margin-top:32px;font-size:13px;color:${c.muted};border-top:1px solid ${c.line};padding-top:16px">${esc(brand.name)} · ${esc(brand.tagline)}<br><a href="mailto:${brand.email}" style="color:${c.accent}">${brand.email}</a> · ${brand.phones.map(fmtPhone).join(" · ")}</p>
</div></body></html>`;

const p = (s: string) => `<p style="font-size:16px;line-height:1.6;color:${c.body};margin:0 0 14px">${s}</p>`;

const table = (rows: [string, string][]) =>
  `<table style="border-collapse:collapse;font-size:15px;width:100%">${rows
    .map(([k, v]) => `<tr><td style="padding:8px 12px 8px 0;color:${c.muted};white-space:nowrap;vertical-align:top">${esc(k)}</td><td style="padding:8px 0;white-space:pre-wrap">${esc(v)}</td></tr>`)
    .join("")}</table>`;

export function teamEmail(subject: string, rows: [string, string][], link: string): Omit<Mail, "to"> {
  return {
    subject,
    html: layout(table(rows) + `<p style="margin-top:24px"><a href="${esc(link)}" style="background:${c.navy};color:#fff;padding:12px 20px;border-radius:6px;text-decoration:none;font-weight:600">Open in dashboard</a></p>`),
    text: rows.map(([k, v]) => `${k}: ${v}`).join("\n") + `\n\n${link}`,
  };
}

export function enquiryAckEmail(firstName: string, property?: string): Omit<Mail, "to"> {
  const about = property ? ` about “${property}”` : "";
  return {
    subject: "We've received your enquiry",
    html: layout(p(`Hi ${esc(firstName)},`) + p(`Thank you for your enquiry${esc(about)}. Our team will call you shortly.`)),
    text: `Hi ${firstName},\n\nThank you for your enquiry${about}. Our team will call you shortly.\n\nTeam ReAsset\n${brand.email}`,
  };
}
