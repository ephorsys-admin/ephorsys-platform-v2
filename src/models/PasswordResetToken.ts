import mongoose, { Document, Model, Schema } from "mongoose";

/**
 * PasswordResetToken — stores everything needed for the forgot-password flow.
 *
 * Flow:
 *  1. Admin requests OTP  →  otpHash stored, expiresAt set to now+10min
 *  2. Admin submits OTP   →  otpHash cleared, resetTokenHash stored, resetTokenExpiresAt = now+15min
 *  3. Admin resets pwd    →  entire document deleted
 *
 * Rate-limit: max OTP_MAX_REQUESTS (3) OTP sends within OTP_WINDOW_MS (15 min).
 */
export interface IPasswordResetToken extends Document {
  email: string;

  // Step 1 → 2: OTP fields
  otpHash: string | null;
  otpExpiresAt: Date | null;
  otpAttempts: number; // wrong OTP guesses for this token

  // Step 2 → 3: Reset token fields (set after OTP verified)
  resetTokenHash: string | null;
  resetTokenExpiresAt: Date | null;

  // Rate limiting: how many OTP emails were sent in the current window
  requestCount: number;
  windowStart: Date;
}

const PasswordResetTokenSchema = new Schema<IPasswordResetToken>(
  {
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      unique: true, // one document per email at a time
    },

    // OTP phase
    otpHash: { type: String, default: null, select: false },
    otpExpiresAt: { type: Date, default: null },
    otpAttempts: { type: Number, default: 0 },

    // Reset-token phase
    resetTokenHash: { type: String, default: null, select: false },
    resetTokenExpiresAt: { type: Date, default: null },

    // Rate-limit window
    requestCount: { type: Number, default: 0 },
    windowStart: { type: Date, default: () => new Date() },
  },
  { timestamps: true }
);

// TTL index: MongoDB will auto-delete documents 30 minutes after creation.
// This is a safety net so stale documents never linger.
PasswordResetTokenSchema.index({ updatedAt: 1 }, { expireAfterSeconds: 1800 });

const PasswordResetTokenModel: Model<IPasswordResetToken> =
  mongoose.models.PasswordResetToken ||
  mongoose.model<IPasswordResetToken>(
    "PasswordResetToken",
    PasswordResetTokenSchema
  );

export default PasswordResetTokenModel;
