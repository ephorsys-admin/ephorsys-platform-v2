#!/usr/bin/env node
/**
 * scripts/init-admin-config.cjs
 *
 * One-time migration: seeds the AdminConfig document in MongoDB so the
 * application can authenticate via the database instead of hardcoded values.
 *
 * Run ONCE after updating .env.local with SMTP settings:
 *   node scripts/init-admin-config.cjs
 *
 * The script is idempotent — re-running it will NOT overwrite an existing config.
 */

"use strict";

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const path = require("path");
const fs = require("fs");

// ── Load .env.local manually (no dotenv dependency required) ────────────────
const envCandidates = [".env.local", ".env"].map((f) => path.resolve(__dirname, "..", f));
const envPath = envCandidates.find((p) => fs.existsSync(p));
if (!envPath) {
  console.error("❌ Neither .env.local nor .env found in project root.");
  process.exit(1);
}
console.log("📄 Using env file:", path.basename(envPath));

const envLines = fs.readFileSync(envPath, "utf-8").split("\n");
for (const line of envLines) {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith("#")) continue;
  const eqIndex = trimmed.indexOf("=");
  if (eqIndex === -1) continue;
  const key = trimmed.slice(0, eqIndex).trim();
  const value = trimmed.slice(eqIndex + 1).trim();
  if (!process.env[key]) process.env[key] = value;
}

// ── Config ──────────────────────────────────────────────────────────────────

/**
 * CHANGE THESE VALUES before running the script.
 *
 * ADMIN_EMAIL   — the email the admin will use to log in and receive OTPs.
 * ADMIN_PASSWORD — the initial plain-text password (will be hashed; not stored).
 */
const ADMIN_EMAIL = "ephorsys@gmail.com";
const ADMIN_PASSWORD = "Ephorsys@20252627"; // apna naya strong password

// ── Schema (inline to avoid TypeScript transpilation) ───────────────────────
const AdminConfigSchema = new mongoose.Schema(
  {
    key: { type: String, enum: ["admin"], default: "admin", unique: true, required: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
  },
  { timestamps: true }
);

const AdminConfig =
  mongoose.models.AdminConfig ||
  mongoose.model("AdminConfig", AdminConfigSchema);

// ── Main ────────────────────────────────────────────────────────────────────
async function main() {
  const MONGODB_URI = process.env.MONGODB_URI;
  if (!MONGODB_URI) {
    console.error("❌ MONGODB_URI not set in .env.local");
    process.exit(1);
  }

  console.log("🔌 Connecting to MongoDB...");
  await mongoose.connect(MONGODB_URI, { bufferCommands: false });
  console.log("✅ Connected.");

  // Check if AdminConfig already exists
  const existing = await AdminConfig.findOne({ key: "admin" });
  if (existing) {
    console.log(
      "\n⚠️  AdminConfig already exists in the database.\n" +
      "   To avoid overwriting your live credentials, this script will NOT update it.\n" +
      "   Use the forgot-password flow in the app to change the password."
    );
    await mongoose.disconnect();
    process.exit(0);
  }

  // Hash the initial password
  console.log("🔐 Hashing password...");
  const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12);

  // Create the document
  await AdminConfig.create({
    key: "admin",
    email: ADMIN_EMAIL.trim().toLowerCase(),
    passwordHash,
  });

  console.log("\n✅ AdminConfig seeded successfully!");
  console.log(`   Email: ${ADMIN_EMAIL}`);
  console.log("   Password: [hashed — stored securely in MongoDB]");
  console.log("\n🚀 You can now log in with these credentials.");
  console.log(
    "   Remember to change the password via the forgot-password flow after first login.\n"
  );

  await mongoose.disconnect();
}

main().catch((err) => {
  console.error("❌ Error:", err);
  process.exit(1);
});
