import { NextRequest, NextResponse } from "next/server";
import { resend } from "@/lib/resend";

export async function GET(req: NextRequest) {
  try {
    if (!process.env.RESEND_API_KEY) {
      return NextResponse.json(
        { error: "RESEND_API_KEY is not configured" },
        { status: 500 }
      );
    }

    // Optional simple password protection for the log
    const requiredPassword = process.env.MAILER_PASSWORD;
    if (requiredPassword) {
      const password = req.nextUrl.searchParams.get("password");
      if (password !== requiredPassword) {
        return NextResponse.json({ error: "Invalid password" }, { status: 401 });
      }
    }

    const limitParam = req.nextUrl.searchParams.get("limit");
    const limit = Math.min(Math.max(Number(limitParam) || 20, 1), 100);

    const after = req.nextUrl.searchParams.get("after") || undefined;
    const before = req.nextUrl.searchParams.get("before") || undefined;

    const { data, error } = await resend.emails.list({
      limit,
      ...(after ? { after } : {}),
      ...(before ? { before } : {}),
    });

    if (error) {
      console.error("Resend list error:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      emails: data?.data ?? [],
      has_more: data?.has_more ?? false,
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Failed to fetch sent emails" },
      { status: 500 }
    );
  }
}
