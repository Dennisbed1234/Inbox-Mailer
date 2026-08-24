import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { resend, FROM } from "@/lib/resend";
import { WelcomeEmail } from "@/emails/welcome";
import { NotificationEmail } from "@/emails/notification";
import { OtpEmail } from "@/emails/otp";

const schema = z.object({
  to: z.string().email("Invalid email address"),
  subject: z.string().min(1, "Subject is required").max(200),
  // Either provide raw html OR a template name
  html: z.string().optional(),
  template: z.enum(["welcome", "notification", "otp"]).optional(),
  // Template-specific data
  name: z.string().optional(),
  actionUrl: z.string().url().optional(),
  title: z.string().optional(),
  message: z.string().optional(),
  meta: z.string().optional(),
  code: z.string().optional(),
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

    // Build the email payload
    let emailPayload: Parameters<typeof resend.emails.send>[0];

    if (data.template === "welcome") {
      emailPayload = {
        from: FROM,
        to: data.to,
        subject: data.subject || "Welcome",
        react: WelcomeEmail({
          name: data.name,
          actionUrl: data.actionUrl,
        }),
      };
    } else if (data.template === "notification") {
      if (!data.title || !data.message) {
        return NextResponse.json(
          { error: "title and message are required for notification template" },
          { status: 400 }
        );
      }
      emailPayload = {
        from: FROM,
        to: data.to,
        subject: data.subject || data.title,
        react: NotificationEmail({
          title: data.title,
          message: data.message,
          meta: data.meta,
        }),
      };
    } else if (data.template === "otp") {
      if (!data.code) {
        return NextResponse.json(
          { error: "code is required for otp template" },
          { status: 400 }
        );
      }
      emailPayload = {
        from: FROM,
        to: data.to,
        subject: data.subject || `Your code: ${data.code}`,
        react: OtpEmail({ code: data.code }),
      };
    } else {
      // Fallback to raw HTML
      if (!data.html) {
        return NextResponse.json(
          { error: "Either html or a valid template is required" },
          { status: 400 }
        );
      }
      emailPayload = {
        from: FROM,
        to: data.to,
        subject: data.subject,
        html: data.html,
      };
    }

    const { data: result, error } = await resend.emails.send(emailPayload);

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
