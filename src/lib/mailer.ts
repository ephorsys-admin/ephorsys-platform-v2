import nodemailer from "nodemailer";

/**
 * Lazily-created Nodemailer transporter.
 * Reads SMTP settings from environment variables at call-time
 * so Next.js doesn't fail at build time if they are missing.
 */
function createTransporter() {
  const host = process.env.SMTP_HOST;
  const port = parseInt(process.env.SMTP_PORT ?? "587", 10);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!host || !user || !pass) {
    throw new Error(
      "Missing SMTP configuration. Set SMTP_HOST, SMTP_USER, and SMTP_PASS in .env.local"
    );
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465, // true for 465, false for 587
    auth: { user, pass },
    tls: {
      rejectUnauthorized: process.env.NODE_ENV === "production",
    },
  });
}

interface SendOtpEmailOptions {
  to: string;
  otp: string;
}

/**
 * Sends a branded OTP email to the admin.
 * The OTP is placed visually in a highlighted box inside the email.
 */
export async function sendOtpEmail({ to, otp }: SendOtpEmailOptions) {
  const transporter = createTransporter();
  const fromName = process.env.SMTP_FROM_NAME ?? "Ephorsys Console";
  const fromEmail = process.env.SMTP_USER!;

  await transporter.sendMail({
    from: `"${fromName}" <${fromEmail}>`,
    to,
    subject: "Your Ephorsys Admin Password Reset OTP",
    text: `Your one-time password (OTP) is: ${otp}\n\nThis code expires in 10 minutes.\nIf you did not request this, please ignore this email and your password will remain unchanged.`,
    html: `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Password Reset OTP</title>
</head>
<body style="margin:0;padding:0;background:#0a0a0a;font-family:'Segoe UI',Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#0a0a0a;padding:40px 20px;">
    <tr>
      <td align="center">
        <table width="100%" style="max-width:520px;background:#111;border:1px solid #1e1e1e;border-radius:16px;overflow:hidden;">
          <!-- Header -->
          <tr>
            <td style="background:linear-gradient(135deg,#1a2e0a,#2a4a10);padding:32px 40px;text-align:center;">
              <p style="margin:0;font-size:13px;color:#74c316;letter-spacing:3px;text-transform:uppercase;font-weight:700;">Ephorsys Console</p>
              <h1 style="margin:8px 0 0;font-size:22px;color:#ffffff;font-weight:800;">Password Reset</h1>
            </td>
          </tr>
          <!-- Body -->
          <tr>
            <td style="padding:36px 40px;">
              <p style="margin:0 0 24px;color:#aaa;font-size:14px;line-height:1.7;">
                A password reset was requested for the Ephorsys admin account. Use the one-time code below to proceed.
              </p>
              <!-- OTP Box -->
              <div style="background:#0d1f04;border:1px solid #3a6012;border-radius:12px;padding:24px;text-align:center;margin:0 0 28px;">
                <p style="margin:0 0 8px;font-size:11px;color:#74c316;letter-spacing:2px;text-transform:uppercase;font-weight:700;">Your OTP Code</p>
                <p style="margin:0;font-size:42px;font-weight:800;color:#74c316;letter-spacing:10px;">${otp}</p>
              </div>
              <!-- Expiry notice -->
              <table cellpadding="0" cellspacing="0" style="width:100%;background:#1a1a0a;border:1px solid #2a2a10;border-radius:8px;margin-bottom:28px;">
                <tr>
                  <td style="padding:12px 16px;">
                    <p style="margin:0;font-size:13px;color:#e0d060;">
                      ⏱ &nbsp;This code expires in <strong>10 minutes</strong>.
                    </p>
                  </td>
                </tr>
              </table>
              <p style="margin:0;color:#555;font-size:12px;line-height:1.6;">
                If you did not request a password reset, please ignore this email. Your password will remain unchanged.
              </p>
            </td>
          </tr>
          <!-- Footer -->
          <tr>
            <td style="border-top:1px solid #1e1e1e;padding:20px 40px;text-align:center;">
              <p style="margin:0;color:#333;font-size:11px;">
                &copy; ${new Date().getFullYear()} Ephorsys &mdash; This is an automated security email, please do not reply.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
    `.trim(),
  });
}
