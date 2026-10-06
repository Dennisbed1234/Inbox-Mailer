import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const password = String(body.password || "").trim();
    const required = process.env.MAILER_PASSWORD;

    if (!required) {
      return NextResponse.json({ ok: true, open: true });
    }

    if (!password || password !== required) {
      return NextResponse.json({ ok: false, error: "Invalid password" }, { status: 401 });
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Auth failed" }, { status: 500 });
  }
}

export async function GET() {
  const required = Boolean(process.env.MAILER_PASSWORD);
  return NextResponse.json({ passwordRequired: required });
}
