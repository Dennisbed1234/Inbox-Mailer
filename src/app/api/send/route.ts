import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { resend } from "@/lib/resend";
import { WelcomeEmail } from "@/emails/welcome";
import { NotificationEmail } from "@/emails/notification";
import { OtpEmail } from "@/emails/otp";

const attachmentSchema = z.object({
  filename: z.string().min(1),
  content: z.string().min(1),
  contentType: z.string().optional(),
});

const schema = z.object({
  to: z.string().email("Invalid email address"),
  subject: z.string().min(1, "Subject is required").max(200),
  html: z.string().optional(),
  template: z.enum(["welcome", "notification", "otp"]).optional(),
  name: z.string().optional(),
  actionUrl: z.string().url().optional(),
  actionLabel: z.string().optional(),
  title: z.string().optional(),
  message: z.string().optional(),
  meta: z.string().optional(),
  code: z.string().optional(),
  expiresInMinutes: z.number().optional(),
  brandName: z.string().optional(),
  logoUrl: z.string().url().optional(),
  primaryColor: z.string().optional(),
  footerText: z.string().optional(),
  supportUrl: z.string().url().optional(),
  previewText: z.string().optional(),
  attachments: z.array(attachmentSchema).max(5).optional(),
  password: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const data = schema.parse(body);

    const requiredPassword = process.env.MAILER_PASSWORD;
    if (requiredPassword) {
      const provided =
        data.password || req.headers.get("x-mailer-password") || "";
      if (provided !== requiredPassword) {
        return NextResponse.json({ error: "Invalid password" }, { status: 401 });
      }
    }

    if (!process.env.RESEND_API_KEY) {
      return NextResponse.json(
        { error: "RESEND_API_KEY is not configured" },
        { status: 500 }
      );
    }

    const sender =
      process.env.EMAIL_FROM || "CryptoByt <onboarding@resend.dev>";

    const brandProps = {
      brandName: data.brandName,
      logoUrl: data.logoUrl,
      primaryColor: data.primaryColor,
      footerText: data.footerText,
      supportUrl: data.supportUrl,
      previewText: data.previewText,
    };

    const attachments = data.attachments?.map((a) => ({
      filename: a.filename,
      content: a.content,
      content_type: a.contentType,
    }));

    let result: { id?: string } | null = null;
    let error: { message: string } | null = null;

    if (data.template === "welcome") {
      const res = await resend.emails.send({
        from: sender,
        to: data.to,
        subject: data.subject || `Welcome to ${data.brandName || "CryptoByt"}`,
        react: WelcomeEmail({
          name: data.name,
          actionUrl: data.actionUrl,
          actionLabel: data.actionLabel,
          ...brandProps,
        }),
        attachments,
      });
      result = res.data;
      error = res.error;
    } else if (data.template === "notification") {
      if (!data.title || !data.message) {
        return NextResponse.json(
          { error: "title and message are required for notification template" },
          { status: 400 }
        );
      }
      const res = await resend.emails.send({
        from: sender,
        to: data.to,
        subject: data.subject || data.title,
        react: NotificationEmail({
          title: data.title,
          message: data.message,
          meta: data.meta,
          ...brandProps,
        }),
        attachments,
      });
      result = res.data;
      error = res.error;
    } else if (data.template === "otp") {
      if (!data.code) {
        return NextResponse.json(
          { error: "code is required for otp template" },
          { status: 400 }
        );
      }
      const res = await resend.emails.send({
        from: sender,
        to: data.to,
        subject: data.subject || `Your code: ${data.code}`,
        react: OtpEmail({
          code: data.code,
          expiresInMinutes: data.expiresInMinutes,
          ...brandProps,
        }),
        attachments,
      });
      result = res.data;
      error = res.error;
    } else {
      if (!data.html) {
        return NextResponse.json(
          { error: "Either html or a valid template is required" },
          { status: 400 }
        );
      }
      const res = await resend.emails.send({
        from: sender,
        to: data.to,
        subject: data.subject,
        html: data.html,
        attachments,
      });
      result = res.data;
      error = res.error;
    }

    if (error) {
      console.error("Resend error:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ id: result?.id, success: true });
  } catch (err) {
    if (err instanceof z.ZodError) {
      const messages = err.issues?.map((e) => e.message) ?? ["Invalid input"];
      return NextResponse.json({ error: messages.join(", ") }, { status: 400 });
    }
    console.error(err);
    return NextResponse.json({ error: "Failed to send email" }, { status: 500 });
  }
}
