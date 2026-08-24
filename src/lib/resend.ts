import { Resend } from "resend";

if (!process.env.RESEND_API_KEY) {
  console.warn("RESEND_API_KEY is not set — emails will fail until configured");
}

export const resend = new Resend(process.env.RESEND_API_KEY);

export const FROM =
  process.env.EMAIL_FROM || "InboxMailer <onboarding@resend.dev>";
