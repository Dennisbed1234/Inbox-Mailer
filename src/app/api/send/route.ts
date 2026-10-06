import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { resend, FROM as FROMAddress } from "@/lib/resend";
