import { NextRequest, NextResponse } from "next/server";
import { checkPassword } from "@/lib/emails";

export async function GET(
  req: NextRequest,
  ctx: { params: Promise<{ id: string }> }
) {
  try {
    const denied = checkPassword(req);
    if (denied) return denied;

    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: "RESEND_API_KEY is not configured" }, { status: 500 });
    }

    const { id } = await ctx.params;
    if (!id) {
      return NextResponse.json({ error: "Missing email id" }, { status: 400 });
    }

    const response = await fetch(`https://api.resend.com/emails/${id}`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      cache: "no-store",
    });

    const json = await response.json();
    if (!response.ok) {
      return NextResponse.json(
        { error: json?.message || "Failed to load email" },
        { status: response.status }
      );
    }

    return NextResponse.json({
      id: json.id,
      to: json.to,
      from: json.from,
      subject: json.subject,
      created_at: json.created_at,
      last_event: json.last_event,
      html: json.html || null,
      text: json.text || null,
    });
  } catch (err: any) {
    console.error(err);
    return NextResponse.json({ error: err.message || "Failed to load email" }, { status: 500 });
  }
}
