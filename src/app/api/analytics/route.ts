import { NextRequest, NextResponse } from "next/server";
import {
  checkPassword,
  fetchResendEmails,
  buildAnalytics,
} from "@/lib/emails";

export async function GET(req: NextRequest) {
  try {
    const denied = checkPassword(req);
    if (denied) return denied;

    const emails = await fetchResendEmails(5, 100);
    const analytics = buildAnalytics(emails);

    return NextResponse.json({
      status: "success",
      source: "resend",
      note: "Open/click events come from Resend delivery tracking — no extra pixels.",
      ...analytics,
    });
  } catch (err: any) {
    console.error(err);
    return NextResponse.json(
      { error: err.message || "Failed to load analytics" },
      { status: 500 }
    );
  }
}
