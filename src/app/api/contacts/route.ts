import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { resend } from "@/lib/resend";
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

async function fetchResendContacts(): Promise<
  { id: string; email: string; first_name: string | null; last_name: string | null; created_at: string }[]
> {
  const all: {
    id: string;
    email: string;
    first_name: string | null;
    last_name: string | null;
    created_at: string;
  }[] = [];

  try {
    // Resend contacts.list — single call covers most accounts
    const { data, error } = await resend.contacts.list();
    if (error) {
      console.error("Resend contacts.list error:", error);
      return all;
    }
    const list = (data as any)?.data || [];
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
  fromResend: Awaited<ReturnType<typeof fetchResendContacts>>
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

    const { data, error } = await resend.contacts.create({
      email: normalized,
      firstName: firstName?.trim() || undefined,
      lastName: lastName?.trim() || undefined,
      unsubscribed: false,
    });

    if (error) {
      const msg =
        (error as any)?.message ||
        (typeof error === "string" ? error : "Failed to create contact");
      return NextResponse.json({ error: msg }, { status: 400 });
    }

    return NextResponse.json({
      status: "success",
      contact: {
        id: data?.id,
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
