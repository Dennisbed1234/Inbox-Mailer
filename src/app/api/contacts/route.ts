import { NextRequest, NextResponse } from "next/server";
import {
  checkPassword,
  fetchResendEmails,
  buildContacts,
} from "@/lib/emails";

export async function GET(req: NextRequest) {
  try {
    const denied = checkPassword(req);
    if (denied) return denied;

    const limit = Math.min(
      Math.max(Number(req.nextUrl.searchParams.get("limit") || 5000), 1),
      20000
    );
    const emails = await fetchResendEmails(5, 100);
    const contacts = buildContacts(emails).slice(0, limit);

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
