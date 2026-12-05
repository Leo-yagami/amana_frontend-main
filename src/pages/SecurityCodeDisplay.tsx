import { useState, useEffect, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import { authApi } from "@/services/api.service";
import { useHaptics } from "@/hooks/use-haptics";
import {
  ShieldCheck,
  ShieldAlert,
  Copy,
  Check,
  Clock,
  Loader2,
  Sparkles,
} from "lucide-react";
import gsap from "gsap";

export default function SecurityCodeDisplay() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const haptics = useHaptics();

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [otpCode, setOtpCode] = useState<string>("");
  const [otpType, setOtpType] = useState<string>("signup");
  const [recipientEmail, setRecipientEmail] = useState<string>("");
  const [remainingSeconds, setRemainingSeconds] = useState<number>(600);
  const [copied, setCopied] = useState(false);

  const cardRef = useRef<HTMLDivElement>(null);
  const copyTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Fetch OTP securely using single-use retrievalToken
  useEffect(() => {
    if (!token || token.trim().length < 16) {
      setIsLoading(false);
      setError("Missing or invalid security verification token.");
      return;
    }

    let isMounted = true;
    authApi
      .revealOtp(token.trim())
      .then((res) => {
        if (!isMounted) return;
        setOtpCode(res.data.otp);
        setOtpType(res.data.type || "signup");
        setRecipientEmail(res.data.email || "");
        setRemainingSeconds(res.data.expiresInSeconds ?? 600);
        setIsLoading(false);
      })
      .catch((err) => {
        if (!isMounted) return;
        setIsLoading(false);
        setError(
          err.response?.data?.message ||
            "This verification link has expired or has already been used."
        );
      });

    return () => {
      isMounted = false;
    };
  }, [token]);

  // Entrance animation adhering to Emil Kowalski curve (fast ease-out, no scale(0))
  useEffect(() => {
    if (!isLoading && cardRef.current) {
      const ctx = gsap.context(() => {
        gsap.fromTo(
          cardRef.current,
          { opacity: 0, scale: 0.97, y: 12 },
          {
            opacity: 1,
            scale: 1,
            y: 0,
            duration: 0.25,
            ease: "cubic-bezier(0.23, 1, 0.32, 1)",
          }
        );
      });
      return () => ctx.revert();
    }
  }, [isLoading]);

  // Expiration countdown ticker
  useEffect(() => {
    if (isLoading || error || remainingSeconds <= 0) return;

    const timer = setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setError("Your verification code has expired. Please request a new one.");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isLoading, error, remainingSeconds]);

  // Tactile Copy Handler
  const handleCopyCode = async () => {
    if (!otpCode || remainingSeconds <= 0) return;

    try {
      await navigator.clipboard.writeText(otpCode);
      setCopied(true);
      haptics.success();

      if (copyTimeoutRef.current) {
        clearTimeout(copyTimeoutRef.current);
      }
      copyTimeoutRef.current = setTimeout(() => {
        setCopied(false);
      }, 2500);
    } catch {
      // Fallback: clipboard permission denied
      haptics.impact();
    }
  };

  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  return (
    <main className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center p-4 sm:p-6 text-slate-900 dark:text-slate-100 selection:bg-emerald-500/20">
      {/* Top Brand Pill */}
      <div className="mb-6 flex items-center gap-2 px-3 py-1.5 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm text-xs font-semibold tracking-wide text-slate-600 dark:text-slate-400">
        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
        Amana Direct Aid · Security Portal
      </div>

      <div
        ref={cardRef}
        className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden"
      >
        {/* Accent Glow */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 via-teal-500 to-sky-500" />

        {isLoading ? (
          <div className="py-16 flex flex-col items-center justify-center text-center space-y-4">
            <Loader2 className="w-8 h-8 text-emerald-600 animate-spin" />
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
              Verifying security token...
            </p>
          </div>
        ) : error ? (
          /* Error State */
          <div className="text-center py-6 space-y-4">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 flex items-center justify-center text-amber-600 dark:text-amber-400">
              <ShieldAlert className="w-7 h-7" />
            </div>

            <div className="space-y-2">
              <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                Verification Link Expired
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed max-w-xs mx-auto">
                {error}
              </p>
            </div>

            <div className="pt-2">
              <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 rounded-xl p-3 text-center">
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Switch back to your active <strong>Amana</strong> tab and click <strong>&quot;Resend Code&quot;</strong> to receive a fresh verification link.
                </p>
              </div>
            </div>
          </div>
        ) : (
          /* Active Code Display */
          <div className="text-center space-y-6">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400 uppercase tracking-widest">
                <ShieldCheck className="w-4 h-4" />
                Verified Identity Request
              </div>
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
                Your Verification Code
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                {otpType === "signup"
                  ? "Enter this code to complete your registration."
                  : "Enter this code to set your new password."}
              </p>
            </div>

            {/* Monospace Digits Container */}
            <div className="relative group">
              <div
                onClick={handleCopyCode}
                title="Click anywhere to copy"
                className="cursor-pointer bg-slate-50 dark:bg-slate-950 border-2 border-dashed border-slate-200 dark:border-slate-800 hover:border-emerald-500/50 dark:hover:border-emerald-500/50 rounded-2xl py-6 px-4 transition-all duration-150 select-all"
              >
                <span className="font-mono text-3xl sm:text-4xl font-extrabold tracking-[10px] sm:tracking-[14px] text-slate-900 dark:text-slate-100 pl-[10px] sm:pl-[14px]">
                  {otpCode}
                </span>
              </div>
            </div>

            {/* Tactile Copy Button */}
            <div>
              <button
                type="button"
                onClick={handleCopyCode}
                className={`w-full flex items-center justify-center gap-2 py-3 px-5 rounded-xl font-semibold text-sm transition-all duration-150 active:scale-[0.97] shadow-sm ${
                  copied
                    ? "bg-emerald-600 text-white border border-emerald-500 shadow-emerald-500/20"
                    : "bg-slate-900 hover:bg-slate-800 text-white dark:bg-slate-100 dark:hover:bg-white dark:text-slate-900 border border-transparent"
                }`}
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 animate-in zoom-in-75 duration-150 text-white" />
                    <span>Copied to Clipboard!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-slate-400 dark:text-slate-600" />
                    <span>Copy Verification Code</span>
                  </>
                )}
              </button>
            </div>

            {/* Expiry & Return Guidance */}
            <div className="space-y-3 pt-1 border-t border-slate-100 dark:border-slate-800/80">
              <div className="flex items-center justify-center gap-1.5 text-xs font-medium text-amber-600 dark:text-amber-400">
                <Clock className="w-3.5 h-3.5" />
                <span>Code expires in {formatTime(remainingSeconds)}</span>
              </div>

              <div className="bg-emerald-50/70 dark:bg-emerald-950/20 border border-emerald-200/60 dark:border-emerald-800/40 rounded-xl p-3 text-left">
                <div className="flex items-start gap-2">
                  <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <p className="text-xs text-emerald-900 dark:text-emerald-300 leading-relaxed font-medium">
                    Switch back to your active <strong>Amana</strong> tab and paste this code into the 6-digit box.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Security Disclaimer */}
      <p className="mt-6 text-[11px] text-slate-400 dark:text-slate-600 text-center max-w-xs leading-relaxed">
        This single-use code was generated for{" "}
        <span className="font-semibold text-slate-600 dark:text-slate-400">
          {recipientEmail || "your account"}
        </span>
        . Never share this code with anyone.
      </p>
    </main>
  );
}
