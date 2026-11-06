import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import AdminConfigModel from "@/models/AdminConfig";
import PasswordResetTokenModel from "@/models/PasswordResetToken";

/** Minimum password length */
const MIN_PASSWORD_LENGTH = 8;

/**
 * Validate password complexity:
 *  - At least 8 characters
 *  - At least one uppercase letter
 *  - At least one lowercase letter
 *  - At least one digit
 *  - At least one special character
 */
function validatePasswordStrength(password: string): string | null {
  if (password.length < MIN_PASSWORD_LENGTH) {
    return `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
  }
  if (!/[A-Z]/.test(password)) {
    return "Password must contain at least one uppercase letter.";
  }
  if (!/[a-z]/.test(password)) {
    return "Password must contain at least one lowercase letter.";
  }
  if (!/[0-9]/.test(password)) {
    return "Password must contain at least one number.";
  }
  if (!/[^A-Za-z0-9]/.test(password)) {
    return "Password must contain at least one special character (!@#$%^&* etc.).";
  }
  return null; // valid
}

/**
 * POST /api/auth/forgot-password/reset-password
 * Body: { email: string; resetToken: string; newPassword: string }
 *
 * Security:
 *  - resetToken verified via bcrypt.compare (timing-safe)
 *  - Token is single-use: document deleted immediately after successful update
 *  - New password hashed with bcrypt cost factor 12 before storage
 *  - Password complexity enforced server-side
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    const email: string = (body?.email ?? "").trim().toLowerCase();
    const resetToken: string = (body?.resetToken ?? "").trim();
    const newPassword: string = body?.newPassword ?? "";

    if (!email || !resetToken || !newPassword) {
      return NextResponse.json(
        { error: "Email, reset token, and new password are required." },
        { status: 400 }
      );
    }

    // Server-side password strength validation
    const strengthError = validatePasswordStrength(newPassword);
    if (strengthError) {
      return NextResponse.json({ error: strengthError }, { status: 400 });
    }

    await connectDB();

    // Fetch token document — include secret field
    const tokenDoc = await PasswordResetTokenModel.findOne({ email }).select(
      "+resetTokenHash"
    );

    if (!tokenDoc || !tokenDoc.resetTokenHash || !tokenDoc.resetTokenExpiresAt) {
      return NextResponse.json(
        { error: "Invalid or expired reset token." },
        { status: 400 }
      );
    }

    // Check reset token expiry
    if (new Date() > tokenDoc.resetTokenExpiresAt) {
      await PasswordResetTokenModel.deleteOne({ email });
      return NextResponse.json(
        { error: "Reset token has expired. Please request a new OTP." },
        { status: 400 }
      );
    }

    // Verify reset token (constant-time compare via bcrypt)
    const isValid = await bcrypt.compare(resetToken, tokenDoc.resetTokenHash);
    if (!isValid) {
      // Delete document immediately — reset token is single-use and cannot be guessed
      await PasswordResetTokenModel.deleteOne({ email });
      return NextResponse.json(
        { error: "Invalid or expired reset token." },
        { status: 400 }
      );
    }

    // Hash the new password
    const newPasswordHash = await bcrypt.hash(newPassword, 12);

    // Update the admin config with new password hash
    const updated = await AdminConfigModel.findOneAndUpdate(
      { key: "admin", email },
      { passwordHash: newPasswordHash },
      { new: true }
    );

    if (!updated) {
      return NextResponse.json(
        { error: "Admin account not found." },
        { status: 404 }
      );
    }

    // Single-use: delete the token document immediately
    await PasswordResetTokenModel.deleteOne({ email });

    return NextResponse.json(
      { message: "Password updated successfully. You may now sign in." },
      { status: 200 }
    );
  } catch (err) {
    console.error("[reset-password] Error:", err);
    return NextResponse.json(
      { error: "An internal error occurred. Please try again." },
      { status: 500 }
    );
  }
}
