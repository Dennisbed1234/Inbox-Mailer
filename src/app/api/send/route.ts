import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { resend, FROM } from "@/lib/resend";

const schema = z.object({
  to: z.string().email("Invalid email address"),
  subject: z.string().min(1, "Subject is required").max(200),
  html: z.string().min(1, "Body is required"),
  password: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const data = schema.parse(body);

    // Optional simple password protection
    const requiredPassword = process.env.MAILER_PASSWORD;
    if (requiredPassword && data.password !== requiredPassword) {
      return NextResponse.json({ error: "Invalid password" }, { status: 401 });
    }

    if (!process.env.RESEND_API_KEY) {
      return NextResponse.json(
        { error: "RESEND_API_KEY is not configured" },
        { status: 500 }
      );
    }

    const { data: result, error } = await resend.emails.send({
      from: FROM,
      to: data.to,
      subject: data.subject,
      html: data.html,
    });

    if (error) {
      console.error("Resend error:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ id: result?.id, success: true });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { error: err.errors.map((e) => e.message).join(", ") },
        { status: 400 }
      );
    }
    console.error(err);
    return NextResponse.json({ error: "Failed to send email" }, { status: 500 });
  }
}
