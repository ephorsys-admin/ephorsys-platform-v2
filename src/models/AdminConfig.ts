import mongoose, { Document, Model, Schema } from "mongoose";

/**
 * AdminConfig — singleton document that stores the admin password hash.
 * Replaces the hardcoded ADMIN_PASSWORD_HASH in auth.ts so the password
 * can be updated at runtime via the forgot-password flow.
 *
 * Only ONE document with key = "admin" should ever exist.
 */
export interface IAdminConfig extends Document {
  key: "admin";
  email: string;
  passwordHash: string;
}

const AdminConfigSchema = new Schema<IAdminConfig>(
  {
    key: {
      type: String,
      enum: ["admin"],
      default: "admin",
      unique: true,
      required: true,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false, // never returned in queries unless explicitly requested
    },
  },
  { timestamps: true }
);

const AdminConfigModel: Model<IAdminConfig> =
  mongoose.models.AdminConfig ||
  mongoose.model<IAdminConfig>("AdminConfig", AdminConfigSchema);

export default AdminConfigModel;
