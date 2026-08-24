import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  try {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "RESEND_API_KEY is not configured" },
        { status: 500 }
      );
    }

    const requiredPassword = process.env.MAILER_PASSWORD;
    if (requiredPassword) {
      const password = req.nextUrl.searchParams.get("password");
      if (password !== requiredPassword) {
        return NextResponse.json({ error: "Invalid password" }, { status: 401 });
      }
    }

    const limitParam = req.nextUrl.searchParams.get("limit");
    const limit = Math.min(Math.max(Number(limitParam) || 20, 1), 100);
    const after = req.nextUrl.searchParams.get("after");
    const before = req.nextUrl.searchParams.get("before");

    const params = new URLSearchParams({ limit: String(limit) });
    if (after) params.set("after", after);
    if (before) params.set("before", before);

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
      console.error("Resend list error:", json);
      return NextResponse.json(
        { error: json?.message || "Failed to list emails" },
        { status: response.status }
      );
    }

    return NextResponse.json({
      emails: json?.data ?? [],
      has_more: Boolean(json?.has_more),
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Failed to fetch sent emails" },
      { status: 500 }
    );
  }
}
