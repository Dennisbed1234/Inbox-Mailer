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

    const emails = await fetchResendEmails(5, 100);
    const contacts = buildContacts(emails);

    return NextResponse.json({
      status: "success",
      count: contacts.length,
      leads: contacts,
    });
  } catch (err: any) {
    console.error(err);
    return NextResponse.json(
      { error: err.message || "Failed to load leads" },
      { status: 500 }
    );
  }
}
