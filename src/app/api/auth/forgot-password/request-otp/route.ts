import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import AdminConfigModel from "@/models/AdminConfig";
import PasswordResetTokenModel from "@/models/PasswordResetToken";
import { sendOtpEmail } from "@/lib/mailer";

/** Config constants */
const OTP_EXPIRY_MS = 10 * 60 * 1000; // 10 minutes
const OTP_WINDOW_MS = 15 * 60 * 1000; // 15-minute rate-limit window
const OTP_MAX_REQUESTS = 3;            // max OTP emails per window

/** Generate a cryptographically secure 6-digit numeric OTP */
function generateOtp(): string {
  // Use crypto.randomInt for uniform distribution with no modulo bias
  return String(crypto.randomInt(100_000, 999_999));
}

/**
 * POST /api/auth/forgot-password/request-otp
 * Body: { email: string }
 *
 * Security:
 *  - Always returns the same success response regardless of whether the email
 *    matches (prevents user enumeration).
 *  - Rate-limited: max 3 OTP requests per 15 minutes per email.
 *  - OTP is hashed with bcrypt before storage.
 */
export async function POST(req: NextRequest) {
  // Generic success message shown for every valid-format request
  const SAFE_RESPONSE = NextResponse.json(
    { message: "If that email is registered, an OTP has been sent." },
    { status: 200 }
  );

  try {
    const body = await req.json().catch(() => null);
    const email: string = (body?.email ?? "").trim().toLowerCase();

    // Basic email format guard (not a disclosure — just saves a DB round-trip
    // for obviously invalid input)
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Invalid email format." },
        { status: 400 }
      );
    }

    await connectDB();

    // 1. Verify the email matches the registered admin email
    const adminConfig = await AdminConfigModel.findOne({ key: "admin" });
    if (!adminConfig || adminConfig.email !== email) {
      // Return safe response — don't reveal whether the email is known
      return SAFE_RESPONSE;
    }

    // 2. Rate-limit check / upsert token document
    const now = new Date();
    let tokenDoc = await PasswordResetTokenModel.findOne({ email });

    if (tokenDoc) {
      const windowAge = now.getTime() - tokenDoc.windowStart.getTime();

      if (windowAge < OTP_WINDOW_MS) {
        // Still within the rate-limit window
        if (tokenDoc.requestCount >= OTP_MAX_REQUESTS) {
          // Hit the cap — still return safe response (don't confirm cap)
          return SAFE_RESPONSE;
        }
        tokenDoc.requestCount += 1;
      } else {
        // Window expired — reset counters
        tokenDoc.requestCount = 1;
        tokenDoc.windowStart = now;
        tokenDoc.otpAttempts = 0;
      }
    } else {
      tokenDoc = new PasswordResetTokenModel({
        email,
        requestCount: 1,
        windowStart: now,
      });
    }

    // 3. Generate OTP and hash it
    const otp = generateOtp();
    const otpHash = await bcrypt.hash(otp, 12);

    tokenDoc.otpHash = otpHash;
    tokenDoc.otpExpiresAt = new Date(now.getTime() + OTP_EXPIRY_MS);
    tokenDoc.otpAttempts = 0;
    // Clear any stale reset token
    tokenDoc.resetTokenHash = null;
    tokenDoc.resetTokenExpiresAt = null;

    await tokenDoc.save();

    // 4. Send the OTP email
    await sendOtpEmail({ to: email, otp });

    return SAFE_RESPONSE;
  } catch (err) {
    console.error("[request-otp] Error:", err);
    return NextResponse.json(
      { error: "An internal error occurred. Please try again." },
      { status: 500 }
    );
  }
}
