import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { resend, from as FROMAddress } from "@/lib/resend";
import { WelcomeEmail } from "@/emails/welcome";
import { NotificationEmail } from "@/emails/notification";
import { OtpEmail } from "@/emails/otp";

// Note: resend.ts exports `FROM` (uppercase). Re-export alias for TS.
import { FROM as FROM } from "@/lib/resend";
