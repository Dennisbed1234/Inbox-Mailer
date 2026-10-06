import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  checkPassword,
  fetchResendEmails,
  buildContacts,
} from "@/lib/emails";

type MergedContact = {
  email: string;
  firstName: string;
  lastName: string;
  sendCount: number;
  lastSentAt: string;
  lastSubject: string;
  lastEvent: string;
  source: "manual" | "sent" | "both";
  contactId?: string;
};

type ResendContact = {
  id: string;
  email: string;
  first_name: string | null;
  last_name: string | null;
  created_at: string;
};

async function fetchResendContacts(): Promise<ResendContact[]> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return [];

  const all: ResendContact[] = [];
  try {
    // Global Contacts API (no audience id required)
    const res = await fetch("https://api.resend.com/contacts?limit=100", {
      method: "GET",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      cache: "no-store",
    });
    const json = await res.json();
    if (!res.ok) {
      console.error("Resend contacts.list error:", json);
      return all;
    }
    const list = json?.data || [];
    for (const c of list) {
      if (!c?.email) continue;
      all.push({
        id: c.id,
        email: String(c.email).trim().toLowerCase(),
        first_name: c.first_name || null,
        last_name: c.last_name || null,
        created_at: c.created_at || new Date().toISOString(),
      });
    }
  } catch (err) {
    console.error("fetchResendContacts failed:", err);
  }
  return all;
}

function mergeContacts(
  fromEmails: ReturnType<typeof buildContacts>,
  fromResend: ResendContact[]
): MergedContact[] {
  const map = new Map<string, MergedContact>();

  for (const e of fromEmails) {
    map.set(e.email, {
      email: e.email,
      firstName: "",
      lastName: "",
      sendCount: e.sendCount,
      lastSentAt: e.lastSentAt,
      lastSubject: e.lastSubject,
      lastEvent: e.lastEvent,
      source: "sent",
    });
  }

  for (const r of fromResend) {
    const existing = map.get(r.email);
    if (existing) {
      existing.firstName = r.first_name || existing.firstName;
      existing.lastName = r.last_name || existing.lastName;
      existing.contactId = r.id;
      existing.source = "both";
    } else {
      map.set(r.email, {
        email: r.email,
        firstName: r.first_name || "",
        lastName: r.last_name || "",
        sendCount: 0,
        lastSentAt: r.created_at,
        lastSubject: "",
        lastEvent: "MANUAL",
        source: "manual",
        contactId: r.id,
      });
    }
  }

  return Array.from(map.values()).sort(
    (a, b) => +new Date(b.lastSentAt) - +new Date(a.lastSentAt)
  );
}

export async function GET(req: NextRequest) {
  try {
    const denied = checkPassword(req);
    if (denied) return denied;

    const limit = Math.min(
      Math.max(Number(req.nextUrl.searchParams.get("limit") || 5000), 1),
      20000
    );

    const [emails, resendContacts] = await Promise.all([
      fetchResendEmails(5, 100),
      fetchResendContacts(),
    ]);

    const fromEmails = buildContacts(emails);
    const contacts = mergeContacts(fromEmails, resendContacts).slice(0, limit);

    return NextResponse.json({
      status: "success",
      count: contacts.length,
      contacts,
    });
  } catch (err: any) {
    console.error(err);
    return NextResponse.json(
      { error: err.message || "Failed to load contacts" },
      { status: 500 }
    );
  }
}

const createSchema = z.object({
  email: z.string().email(),
  firstName: z.string().optional(),
  lastName: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const denied = checkPassword(req);
    if (denied) return denied;

    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "RESEND_API_KEY is not configured" },
        { status: 500 }
      );
    }

    const body = await req.json();
    const parsed = createSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || "Invalid input" },
        { status: 400 }
      );
    }

    const { email, firstName, lastName } = parsed.data;
    const normalized = email.trim().toLowerCase();

    const payload: Record<string, unknown> = {
      email: normalized,
      unsubscribed: false,
    };
    if (firstName?.trim()) payload.first_name = firstName.trim();
    if (lastName?.trim()) payload.last_name = lastName.trim();

    const res = await fetch("https://api.resend.com/contacts", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });
    const json = await res.json();

    if (!res.ok) {
      const msg =
        json?.message ||
        json?.error ||
        (typeof json === "string" ? json : "Failed to create contact");
      return NextResponse.json(
        { error: msg },
        { status: res.status >= 400 ? res.status : 400 }
      );
    }

    return NextResponse.json({
      status: "success",
      contact: {
        id: json?.id || json?.data?.id,
        email: normalized,
        firstName: firstName?.trim() || "",
        lastName: lastName?.trim() || "",
      },
    });
  } catch (err: any) {
    console.error(err);
    return NextResponse.json(
      { error: err.message || "Failed to add contact" },
      { status: 500 }
    );
  }
}
