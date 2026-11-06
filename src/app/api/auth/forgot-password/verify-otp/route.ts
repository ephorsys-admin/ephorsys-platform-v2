import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import PasswordResetTokenModel from "@/models/PasswordResetToken";

/** Max wrong OTP attempts before the token is invalidated */
const MAX_OTP_ATTEMPTS = 5;

/** How long the reset token (step 2→3 bridge) is valid */
const RESET_TOKEN_EXPIRY_MS = 15 * 60 * 1000; // 15 minutes

/**
 * POST /api/auth/forgot-password/verify-otp
 * Body: { email: string; otp: string }
 *
 * On success: returns a one-time resetToken (UUID) valid for 15 minutes.
 * The resetToken is stored as a bcrypt hash in MongoDB — the plaintext is
 * only ever in memory on this request and passed to the client.
 *
 * Security:
 *  - OTP attempts are counted; after MAX_OTP_ATTEMPTS the document is deleted.
 *  - Expired OTPs are rejected.
 *  - bcrypt.compare is used (no timing attacks via === comparison).
 *  - resetToken is cryptographically random UUID v4.
 */
export async function POST(req: NextRequest) {
  const INVALID_RESPONSE = NextResponse.json(
    { error: "Invalid or expired OTP." },
    { status: 400 }
  );

  try {
    const body = await req.json().catch(() => null);
    const email: string = (body?.email ?? "").trim().toLowerCase();
    const otp: string = (body?.otp ?? "").trim();

    if (!email || !otp) {
      return NextResponse.json(
        { error: "Email and OTP are required." },
        { status: 400 }
      );
    }

    // OTP must be exactly 6 digits
    if (!/^\d{6}$/.test(otp)) {
      return INVALID_RESPONSE;
    }

    await connectDB();

    // Fetch token doc — include secret fields explicitly
    const tokenDoc = await PasswordResetTokenModel.findOne({ email }).select(
      "+otpHash +resetTokenHash"
    );

    if (!tokenDoc || !tokenDoc.otpHash || !tokenDoc.otpExpiresAt) {
      return INVALID_RESPONSE;
    }

    // Check expiry
    if (new Date() > tokenDoc.otpExpiresAt) {
      await PasswordResetTokenModel.deleteOne({ email });
      return INVALID_RESPONSE;
    }

    // Check attempt limit
    if (tokenDoc.otpAttempts >= MAX_OTP_ATTEMPTS) {
      await PasswordResetTokenModel.deleteOne({ email });
      return NextResponse.json(
        { error: "Too many incorrect attempts. Please request a new OTP." },
        { status: 429 }
      );
    }

    // Verify OTP (constant-time compare via bcrypt)
    const isValid = await bcrypt.compare(otp, tokenDoc.otpHash);

    if (!isValid) {
      tokenDoc.otpAttempts += 1;
      await tokenDoc.save();

      const remaining = MAX_OTP_ATTEMPTS - tokenDoc.otpAttempts;
      return NextResponse.json(
        {
          error: `Incorrect OTP. ${remaining} attempt${remaining === 1 ? "" : "s"} remaining.`,
        },
        { status: 400 }
      );
    }

    // OTP is valid — issue a one-time reset token
    const resetToken = crypto.randomUUID(); // cryptographically strong UUID v4
    const resetTokenHash = await bcrypt.hash(resetToken, 12);

    // Clear OTP, store hashed reset token
    tokenDoc.otpHash = null;
    tokenDoc.otpExpiresAt = null;
    tokenDoc.otpAttempts = 0;
    tokenDoc.resetTokenHash = resetTokenHash;
    tokenDoc.resetTokenExpiresAt = new Date(
      Date.now() + RESET_TOKEN_EXPIRY_MS
    );
    await tokenDoc.save();

    return NextResponse.json(
      {
        message: "OTP verified.",
        resetToken, // plaintext — only given once, stored as hash
      },
      { status: 200 }
    );
  } catch (err) {
    console.error("[verify-otp] Error:", err);
    return NextResponse.json(
      { error: "An internal error occurred. Please try again." },
      { status: 500 }
    );
  }
}
