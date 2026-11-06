"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  Mail,
  KeyRound,
  Lock,
  Eye,
  EyeOff,
  Loader2,
  ArrowLeft,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────
type Step = "email" | "otp" | "password" | "done";

interface StepState {
  email: string;
  resetToken: string;
}

// ─── Password strength helpers ─────────────────────────────────────────────
interface StrengthRule {
  label: string;
  test: (p: string) => boolean;
}

const STRENGTH_RULES: StrengthRule[] = [
  { label: "At least 8 characters", test: (p) => p.length >= 8 },
  { label: "One uppercase letter (A-Z)", test: (p) => /[A-Z]/.test(p) },
  { label: "One lowercase letter (a-z)", test: (p) => /[a-z]/.test(p) },
  { label: "One number (0-9)", test: (p) => /[0-9]/.test(p) },
  {
    label: "One special character (!@#$%…)",
    test: (p) => /[^A-Za-z0-9]/.test(p),
  },
];

function getStrengthScore(password: string): number {
  return STRENGTH_RULES.filter((r) => r.test(password)).length;
}

function getStrengthLabel(score: number): { label: string; color: string } {
  if (score <= 1) return { label: "Very Weak", color: "#ef4444" };
  if (score === 2) return { label: "Weak", color: "#f97316" };
  if (score === 3) return { label: "Fair", color: "#eab308" };
  if (score === 4) return { label: "Good", color: "#84cc16" };
  return { label: "Strong", color: "#22c55e" };
}

// ─── OTP Input component ───────────────────────────────────────────────────
function OtpInput({
  value,
  onChange,
  disabled,
}: {
  value: string;
  onChange: (v: string) => void;
  disabled: boolean;
}) {
  const inputs = useRef<(HTMLInputElement | null)[]>([]);
  const digits = value.split("").concat(Array(6).fill("")).slice(0, 6);

  const handleChange = (idx: number, char: string) => {
    const cleaned = char.replace(/\D/g, "").slice(-1);
    const next = [...digits];
    next[idx] = cleaned;
    onChange(next.join(""));
    if (cleaned && idx < 5) inputs.current[idx + 1]?.focus();
  };

  const handleKeyDown = (idx: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace") {
      if (!digits[idx] && idx > 0) {
        const next = [...digits];
        next[idx - 1] = "";
        onChange(next.join(""));
        inputs.current[idx - 1]?.focus();
      } else {
        const next = [...digits];
        next[idx] = "";
        onChange(next.join(""));
      }
    }
    if (e.key === "ArrowLeft" && idx > 0) inputs.current[idx - 1]?.focus();
    if (e.key === "ArrowRight" && idx < 5) inputs.current[idx + 1]?.focus();
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    onChange(pasted.padEnd(6, "").slice(0, 6));
    const focusIdx = Math.min(pasted.length, 5);
    inputs.current[focusIdx]?.focus();
  };

  return (
    <div className="flex gap-3 justify-center" onPaste={handlePaste}>
      {digits.map((digit, idx) => (
        <input
          key={idx}
          ref={(el) => { inputs.current[idx] = el; }}
          id={`otp-digit-${idx}`}
          type="text"
          inputMode="numeric"
          maxLength={1}
          value={digit}
          disabled={disabled}
          onChange={(e) => handleChange(idx, e.target.value)}
          onKeyDown={(e) => handleKeyDown(idx, e)}
          onFocus={(e) => e.target.select()}
          className="w-12 h-14 text-center text-xl font-bold rounded-xl border-2 bg-gray-50 text-gray-900 outline-none transition-all duration-200
            border-gray-200 focus:border-[#74c316] focus:ring-4 focus:ring-[#74c316]/15
            disabled:opacity-40 disabled:cursor-not-allowed
            caret-transparent"
          style={{
            borderColor: digit ? "#74c316" : undefined,
          }}
        />
      ))}
    </div>
  );
}

// ─── Step components ────────────────────────────────────────────────────────

function StepEmail({
  onSuccess,
}: {
  onSuccess: (email: string) => void;
}) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    setError("");

    try {
      const res = await fetch("/api/auth/forgot-password/request-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();

      if (!res.ok) {
        setStatus("error");
        setError(data.error ?? "Something went wrong. Please try again.");
        return;
      }

      setStatus("success");
      // Brief success flash before moving to next step
      setTimeout(() => onSuccess(email), 700);
    } catch {
      setStatus("error");
      setError("Network error. Please check your connection and try again.");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-2">
        <label
          htmlFor="fp-email"
          className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-[#42720e]"
        >
          <Mail className="w-3.5 h-3.5" />
          Admin Email Address
        </label>
        <input
          id="fp-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="admin@ephorsys.com"
          required
          disabled={status === "loading" || status === "success"}
          className="w-full rounded-xl bg-gray-50 border border-gray-200 text-gray-900 placeholder-gray-400 px-4 py-3 text-sm outline-none focus:border-[#74c316] focus:ring-4 focus:ring-[#74c316]/10 transition-all duration-300 disabled:opacity-50"
        />
      </div>

      {error && (
        <div className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-3 leading-relaxed font-medium">
          {error}
        </div>
      )}

      {status === "success" && (
        <div className="text-xs text-green-700 bg-green-50 border border-green-200 rounded-xl px-4 py-3 leading-relaxed font-medium flex items-center gap-2">
          <CheckCircle2 className="w-3.5 h-3.5 flex-shrink-0" />
          OTP sent! Check your inbox…
        </div>
      )}

      <button
        id="fp-send-otp-btn"
        type="submit"
        disabled={status === "loading" || status === "success"}
        className="w-full bg-[#74c316] hover:bg-[#85e219] text-[#021004] font-black py-3.5 px-4 rounded-xl active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none transition-all duration-300 flex items-center justify-center gap-2 shadow-[0_4px_20px_rgba(116,195,22,0.2)] hover:shadow-[0_4px_30px_rgba(116,195,22,0.3)]"
      >
        {status === "loading" ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Sending OTP…
          </>
        ) : status === "success" ? (
          <>
            <CheckCircle2 className="w-4 h-4" />
            OTP Sent!
          </>
        ) : (
          "Send OTP"
        )}
      </button>

      <p className="text-center text-[11px] text-gray-400 leading-relaxed">
        A 6-digit one-time code will be emailed to the registered admin address.
        It expires in <strong>10 minutes</strong>.
      </p>
    </form>
  );
}

function StepOtp({
  email,
  onSuccess,
  onBack,
}: {
  email: string;
  onSuccess: (resetToken: string) => void;
  onBack: () => void;
}) {
  const [otp, setOtp] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [error, setError] = useState("");

  // Resend OTP state
  const [resendCooldown, setResendCooldown] = useState(60);
  const [resendStatus, setResendStatus] = useState<"idle" | "loading" | "sent">("idle");

  // Cooldown timer
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setTimeout(() => setResendCooldown((v) => v - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendCooldown]);

  const handleResend = async () => {
    if (resendCooldown > 0 || resendStatus === "loading") return;
    setResendStatus("loading");
    setError("");
    try {
      await fetch("/api/auth/forgot-password/request-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      setResendStatus("sent");
      setResendCooldown(60);
      setTimeout(() => setResendStatus("idle"), 3000);
    } catch {
      setResendStatus("idle");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length !== 6) return;
    setStatus("loading");
    setError("");

    try {
      const res = await fetch("/api/auth/forgot-password/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp }),
      });
      const data = await res.json();

      if (!res.ok) {
        setStatus("error");
        setError(data.error ?? "Invalid OTP. Please try again.");
        if (res.status === 429) {
          // Locked out — clear OTP
          setOtp("");
        }
        return;
      }

      onSuccess(data.resetToken);
    } catch {
      setStatus("error");
      setError("Network error. Please check your connection and try again.");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="text-center space-y-2">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#e8f5d0] mb-2">
          <ShieldCheck className="w-6 h-6 text-[#42720e]" />
        </div>
        <p className="text-xs text-gray-500 font-medium">
          We sent a 6-digit code to
        </p>
        <p className="text-sm font-bold text-gray-800">{email}</p>
      </div>

      <div className="space-y-3">
        <label className="block text-center text-[10px] font-bold uppercase tracking-widest text-[#42720e]">
          Enter OTP
        </label>
        <OtpInput
          value={otp}
          onChange={setOtp}
          disabled={status === "loading"}
        />
      </div>

      {error && (
        <div className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-3 leading-relaxed font-medium">
          {error}
        </div>
      )}

      <button
        id="fp-verify-otp-btn"
        type="submit"
        disabled={otp.length !== 6 || status === "loading"}
        className="w-full bg-[#74c316] hover:bg-[#85e219] text-[#021004] font-black py-3.5 px-4 rounded-xl active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none transition-all duration-300 flex items-center justify-center gap-2 shadow-[0_4px_20px_rgba(116,195,22,0.2)]"
      >
        {status === "loading" ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Verifying…
          </>
        ) : (
          "Verify OTP"
        )}
      </button>

      {/* Resend + Back row */}
      <div className="flex items-center justify-between text-xs text-gray-400">
        <button
          type="button"
          onClick={onBack}
          className="flex items-center gap-1 hover:text-gray-600 transition-colors"
        >
          <ArrowLeft className="w-3 h-3" />
          Change email
        </button>

        <button
          type="button"
          onClick={handleResend}
          disabled={resendCooldown > 0 || resendStatus === "loading"}
          className="hover:text-[#42720e] disabled:opacity-40 disabled:pointer-events-none transition-colors font-medium"
        >
          {resendStatus === "loading"
            ? "Sending…"
            : resendStatus === "sent"
            ? "✓ Resent!"
            : resendCooldown > 0
            ? `Resend in ${resendCooldown}s`
            : "Resend OTP"}
        </button>
      </div>
    </form>
  );
}

function StepPassword({
  email,
  resetToken,
  onSuccess,
}: {
  email: string;
  resetToken: string;
  onSuccess: () => void;
}) {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [error, setError] = useState("");

  const score = getStrengthScore(password);
  const { label: strengthLabel, color: strengthColor } = getStrengthLabel(score);
  const allRulesPassed = score === STRENGTH_RULES.length;
  const passwordsMatch = password === confirm && confirm.length > 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!allRulesPassed) {
      setError("Please meet all password requirements.");
      return;
    }
    if (!passwordsMatch) {
      setError("Passwords do not match.");
      return;
    }

    setStatus("loading");
    setError("");

    try {
      const res = await fetch("/api/auth/forgot-password/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, resetToken, newPassword: password }),
      });
      const data = await res.json();

      if (!res.ok) {
        setStatus("error");
        setError(data.error ?? "Failed to update password. Please try again.");
        return;
      }

      onSuccess();
    } catch {
      setStatus("error");
      setError("Network error. Please check your connection and try again.");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* New Password */}
      <div className="space-y-2">
        <label
          htmlFor="fp-new-password"
          className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-[#42720e]"
        >
          <Lock className="w-3.5 h-3.5" />
          New Password
        </label>
        <div className="relative">
          <input
            id="fp-new-password"
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            required
            disabled={status === "loading"}
            className="w-full rounded-xl bg-gray-50 border border-gray-200 text-gray-900 placeholder-gray-400 px-4 py-3 pr-11 text-sm outline-none focus:border-[#74c316] focus:ring-4 focus:ring-[#74c316]/10 transition-all duration-300 disabled:opacity-50"
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>

        {/* Strength bar */}
        {password.length > 0 && (
          <div className="space-y-2 pt-1">
            <div className="flex gap-1">
              {Array.from({ length: STRENGTH_RULES.length }).map((_, i) => (
                <div
                  key={i}
                  className="h-1 flex-1 rounded-full transition-all duration-300"
                  style={{
                    backgroundColor: i < score ? strengthColor : "#e5e7eb",
                  }}
                />
              ))}
            </div>
            <p className="text-[11px] font-semibold" style={{ color: strengthColor }}>
              {strengthLabel}
            </p>
            <ul className="space-y-1">
              {STRENGTH_RULES.map((rule) => {
                const passed = rule.test(password);
                return (
                  <li
                    key={rule.label}
                    className="flex items-center gap-2 text-[11px] transition-colors"
                    style={{ color: passed ? "#42720e" : "#9ca3af" }}
                  >
                    <span>{passed ? "✓" : "○"}</span>
                    {rule.label}
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>

      {/* Confirm Password */}
      <div className="space-y-2">
        <label
          htmlFor="fp-confirm-password"
          className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-[#42720e]"
        >
          <Lock className="w-3.5 h-3.5" />
          Confirm Password
        </label>
        <div className="relative">
          <input
            id="fp-confirm-password"
            type={showConfirm ? "text" : "password"}
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            placeholder="••••••••"
            required
            disabled={status === "loading"}
            className="w-full rounded-xl bg-gray-50 border border-gray-200 text-gray-900 placeholder-gray-400 px-4 py-3 pr-11 text-sm outline-none focus:border-[#74c316] focus:ring-4 focus:ring-[#74c316]/10 transition-all duration-300 disabled:opacity-50"
            style={{
              borderColor:
                confirm.length > 0
                  ? passwordsMatch
                    ? "#74c316"
                    : "#ef4444"
                  : undefined,
            }}
          />
          <button
            type="button"
            onClick={() => setShowConfirm((v) => !v)}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
          >
            {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
        {confirm.length > 0 && !passwordsMatch && (
          <p className="text-[11px] text-red-500">Passwords do not match.</p>
        )}
      </div>

      {error && (
        <div className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-3 leading-relaxed font-medium">
          {error}
        </div>
      )}

      <button
        id="fp-reset-password-btn"
        type="submit"
        disabled={!allRulesPassed || !passwordsMatch || status === "loading"}
        className="w-full bg-[#74c316] hover:bg-[#85e219] text-[#021004] font-black py-3.5 px-4 rounded-xl active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none transition-all duration-300 flex items-center justify-center gap-2 shadow-[0_4px_20px_rgba(116,195,22,0.2)]"
      >
        {status === "loading" ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Updating Password…
          </>
        ) : (
          <>
            <KeyRound className="w-4 h-4" />
            Set New Password
          </>
        )}
      </button>
    </form>
  );
}

function StepDone({ onGoToLogin }: { onGoToLogin: () => void }) {
  const [countdown, setCountdown] = useState(5);

  useEffect(() => {
    if (countdown <= 0) {
      onGoToLogin();
      return;
    }
    const t = setTimeout(() => setCountdown((v) => v - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown, onGoToLogin]);

  return (
    <div className="text-center space-y-6 py-4">
      <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-[#e8f5d0]">
        <CheckCircle2 className="w-10 h-10 text-[#42720e]" />
      </div>
      <div className="space-y-2">
        <h2 className="text-lg font-black text-[#042407]">
          Password Updated!
        </h2>
        <p className="text-sm text-gray-500">
          Your admin password has been changed successfully.
        </p>
      </div>
      <button
        id="fp-go-to-login-btn"
        onClick={onGoToLogin}
        className="w-full bg-[#74c316] hover:bg-[#85e219] text-[#021004] font-black py-3.5 px-4 rounded-xl active:scale-[0.98] transition-all duration-300 flex items-center justify-center gap-2 shadow-[0_4px_20px_rgba(116,195,22,0.2)]"
      >
        Go to Login ({countdown})
      </button>
    </div>
  );
}

// ─── Step indicator ─────────────────────────────────────────────────────────
const STEP_LABELS = ["Email", "Verify OTP", "New Password"];

function StepIndicator({ step }: { step: Step }) {
  const stepIndex =
    step === "email" ? 0 : step === "otp" ? 1 : step === "password" ? 2 : 3;

  return (
    <div className="flex items-center justify-center gap-0 mb-8">
      {STEP_LABELS.map((label, idx) => (
        <div key={label} className="flex items-center">
          <div className="flex flex-col items-center gap-1">
            <div
              className="w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold transition-all duration-300"
              style={{
                backgroundColor:
                  idx < stepIndex
                    ? "#74c316"
                    : idx === stepIndex
                    ? "#74c316"
                    : "#e5e7eb",
                color:
                  idx <= stepIndex ? "#021004" : "#9ca3af",
                boxShadow:
                  idx === stepIndex
                    ? "0 0 0 3px rgba(116,195,22,0.2)"
                    : "none",
              }}
            >
              {idx < stepIndex ? "✓" : idx + 1}
            </div>
            <span
              className="text-[9px] font-bold uppercase tracking-wide whitespace-nowrap"
              style={{
                color: idx === stepIndex ? "#42720e" : "#9ca3af",
              }}
            >
              {label}
            </span>
          </div>
          {idx < STEP_LABELS.length - 1 && (
            <div
              className="w-10 h-[2px] mx-1 mb-4 transition-all duration-500"
              style={{
                backgroundColor: idx < stepIndex ? "#74c316" : "#e5e7eb",
              }}
            />
          )}
        </div>
      ))}
    </div>
  );
}

// ─── Main page ─────────────────────────────────────────────────────────────
export default function ForgotPasswordPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("email");
  const [state, setState] = useState<StepState>({ email: "", resetToken: "" });

  const handleEmailSuccess = useCallback((email: string) => {
    setState((s) => ({ ...s, email }));
    setStep("otp");
  }, []);

  const handleOtpSuccess = useCallback((resetToken: string) => {
    setState((s) => ({ ...s, resetToken }));
    setStep("password");
  }, []);

  const handlePasswordSuccess = useCallback(() => {
    setStep("done");
  }, []);

  const goToLogin = useCallback(() => {
    router.push("/admin/login");
  }, [router]);

  const stepTitle =
    step === "email"
      ? "Forgot Password"
      : step === "otp"
      ? "Enter OTP"
      : step === "password"
      ? "Set New Password"
      : "All Done";

  const stepSubtitle =
    step === "email"
      ? "Enter your admin email to receive a one-time password."
      : step === "otp"
      ? "Enter the 6-digit code from your email."
      : step === "password"
      ? "Choose a strong new password for your account."
      : "";

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-black px-4 overflow-hidden select-none">
      <div className="relative z-10 w-full max-w-md mx-auto">
        {/* Logo / header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center mb-2">
            <img
              src="/logo.png"
              alt="Ephorsys Logo"
              className="w-25 h-25 object-contain"
            />
            <span className="text-2xl font-black tracking-tight text-[#62A611]">
              Ephorsys Console
            </span>
          </div>
          <p className="text-gray-400 text-[10px] font-bold tracking-widest uppercase">
            Authentication Portal
          </p>
        </div>

        {/* Card */}
        <div className="bg-white/80 border border-gray-200/50 backdrop-blur-2xl rounded-3xl p-8 sm:p-10 shadow-[0_20px_50px_rgba(0,0,0,0.06)]">
          {/* Step indicator — only for steps 0-2 */}
          {step !== "done" && <StepIndicator step={step} />}

          {/* Step header */}
          {step !== "done" && (
            <div className="mb-6">
              <h1 className="text-xl font-black text-[#042407] tracking-tight">
                {stepTitle}
              </h1>
              {stepSubtitle && (
                <p className="text-gray-500 text-xs mt-1 font-medium">
                  {stepSubtitle}
                </p>
              )}
            </div>
          )}

          {/* Steps */}
          {step === "email" && (
            <StepEmail onSuccess={handleEmailSuccess} />
          )}
          {step === "otp" && (
            <StepOtp
              email={state.email}
              onSuccess={handleOtpSuccess}
              onBack={() => setStep("email")}
            />
          )}
          {step === "password" && (
            <StepPassword
              email={state.email}
              resetToken={state.resetToken}
              onSuccess={handlePasswordSuccess}
            />
          )}
          {step === "done" && (
            <StepDone onGoToLogin={goToLogin} />
          )}

          {/* Back to login link */}
          {step !== "done" && (
            <div className="mt-6 text-center">
              <button
                type="button"
                onClick={goToLogin}
                className="text-xs text-gray-400 hover:text-[#42720e] transition-colors flex items-center gap-1 mx-auto"
              >
                <ArrowLeft className="w-3 h-3" />
                Back to Login
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
