import { NextRequest } from "next/server";

export type ResendEmail = {
  id: string;
  to: string[];
  from: string;
  subject: string;
  created_at: string;
  last_event: string | null;
};

export function checkPassword(req: NextRequest): Response | null {
  const required = process.env.MAILER_PASSWORD;
  if (!required) return null;
  const password =
    req.nextUrl.searchParams.get("password") ||
    req.headers.get("x-mailer-password") ||
    "";
  if (password !== required) {
    return new Response(JSON.stringify({ error: "Invalid password" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }
  return null;
}

/** Fetch up to `maxPages` pages from Resend emails list (newest first). */
export async function fetchResendEmails(
  maxPages = 5,
  pageSize = 100
): Promise<ResendEmail[]> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) throw new Error("RESEND_API_KEY is not configured");

  const all: ResendEmail[] = [];
  let after: string | undefined;

  for (let page = 0; page < maxPages; page++) {
    const params = new URLSearchParams({ limit: String(pageSize) });
    if (after) params.set("after", after);

    const response = await fetch(
      `https://api.resend.com/emails?${params.toString()}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        cache: "no-store",
      }
    );

    const json = await response.json();
    if (!response.ok) {
      throw new Error(json?.message || "Failed to list emails");
    }

    const batch: ResendEmail[] = (json?.data || []).map((e: any) => ({
      id: e.id,
      to: Array.isArray(e.to) ? e.to : e.to ? [e.to] : [],
      from: e.from || "",
      subject: e.subject || "",
      created_at: e.created_at || new Date().toISOString(),
      last_event: e.last_event || null,
    }));

    all.push(...batch);
    if (!json?.has_more || batch.length === 0) break;
    after = batch[batch.length - 1]?.id;
    if (!after) break;
  }

  return all;
}

export function domainOf(email: string): string {
  const at = email.lastIndexOf("@");
  return at >= 0 ? email.slice(at + 1).toLowerCase() : "unknown";
}

export function eventLabel(e: string | null | undefined): string {
  return (e || "sent").toLowerCase().replace(/_/g, " ");
}

export type ContactRow = {
  email: string;
  sendCount: number;
  lastSentAt: string;
  lastSubject: string;
  lastEvent: string;
  ids: string[];
};

export function buildContacts(emails: ResendEmail[]): ContactRow[] {
  const map = new Map<string, ContactRow>();
  for (const em of emails) {
    for (const raw of em.to || []) {
      const email = String(raw).trim().toLowerCase();
      if (!email || !email.includes("@")) continue;
      const existing = map.get(email);
      if (!existing) {
        map.set(email, {
          email,
          sendCount: 1,
          lastSentAt: em.created_at,
          lastSubject: em.subject || "",
          lastEvent: (em.last_event || "sent").toUpperCase(),
          ids: [em.id],
        });
      } else {
        existing.sendCount += 1;
        existing.ids.push(em.id);
        if (new Date(em.created_at) > new Date(existing.lastSentAt)) {
          existing.lastSentAt = em.created_at;
          existing.lastSubject = em.subject || "";
          existing.lastEvent = (em.last_event || "sent").toUpperCase();
        }
      }
    }
  }
  return Array.from(map.values()).sort(
    (a, b) => +new Date(b.lastSentAt) - +new Date(a.lastSentAt)
  );
}

export function buildAnalytics(emails: ResendEmail[]) {
  const now = Date.now();
  const dayMs = 86400000;
  let sent = 0;
  let failed = 0;
  let delivered = 0;
  let opened = 0;
  let today = 0;
  let last7 = 0;
  const contacts = new Set<string>();
  const byDayMap = new Map<string, { sent: number; opened: number; failed: number }>();
  const domainMap = new Map<string, number>();

  for (let i = 6; i >= 0; i--) {
    const d = new Date(now - i * dayMs);
    const key = d.toISOString().slice(0, 10);
    byDayMap.set(key, { sent: 0, opened: 0, failed: 0 });
  }

  for (const em of emails) {
    const event = (em.last_event || "sent").toLowerCase();
    const t = +new Date(em.created_at);
    const dayKey = new Date(em.created_at).toISOString().slice(0, 10);

    const isFail = ["bounced", "complained", "failed"].includes(event);
    const isOpen = ["opened", "clicked"].includes(event);
    const isDelivered = ["delivered", "opened", "clicked", "sent"].includes(event);

    if (isFail) failed += 1;
    else {
      sent += 1;
      if (isDelivered) delivered += 1;
      if (isOpen) opened += 1;
    }

    if (now - t < dayMs) today += 1;
    if (now - t < 7 * dayMs) last7 += 1;

    const day = byDayMap.get(dayKey);
    if (day) {
      if (isFail) day.failed += 1;
      else {
        day.sent += 1;
        if (isOpen) day.opened += 1;
      }
    }

    for (const raw of em.to || []) {
      const email = String(raw).trim().toLowerCase();
      if (!email.includes("@")) continue;
      contacts.add(email);
      const dom = domainOf(email);
      domainMap.set(dom, (domainMap.get(dom) || 0) + 1);
    }
  }

  const total = emails.length;
  const openRate = sent > 0 ? Math.round((opened / sent) * 100) : 0;
  const failRate = total > 0 ? Math.round((failed / total) * 100) : 0;

  const byDay = Array.from(byDayMap.entries()).map(([date, v]) => ({
    date,
    ...v,
  }));

  const topDomains = Array.from(domainMap.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 12);

  return {
    totals: {
      total,
      sent,
      failed,
      delivered,
      opened,
      today,
      last7,
      uniqueContacts: contacts.size,
      openRate,
      failRate,
    },
    byDay,
    topDomains,
  };
}
