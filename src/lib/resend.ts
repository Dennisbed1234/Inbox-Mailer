import { Resend } from "resend";

// Resend accepts an empty string; real sends are guarded in the API routes
export const resend = new Resend(process.env.RESEND_API_KEY || "re_placeholder");

export const FROM =
  process.env.EMAIL_FROM || "InboxMailer <onboarding@resend.dev>";
