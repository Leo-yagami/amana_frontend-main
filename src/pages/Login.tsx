import { useState, useEffect, useCallback } from "react";
import { useNavigate, Link, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/contexts/AuthContext";
import { authApi } from "@/services/api.service";
import {
  isValidEmail,
  isValidOtp,
  validateNewPassword,
  formatSeconds,
} from "@/utils/authValidation";
import { AuthShell, AuthStage } from "@/components/auth/AuthShell";
import { useAuthStage } from "@/components/auth/AuthStageContext";
import { useHaptics } from "@/hooks/use-haptics";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import {
  Loader2,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
} from "lucide-react";
import { playSignIn } from "@/lib/authTransition";
import { playToPayment } from "@/lib/paymentTransition";
import { playFadeTransition } from "@/components/ViewTransition";
import { useAnimationCoordinator } from "@/components/AnimationCoordinator";
import {
  shouldPlayNoveltyOnLogin,
  markPaymentTransitionSeen,
  markDashboardTransitionSeen,
  markLoggedIn,
} from "@/lib/noveltyTransitions";

/** Authentic Colored Google "G" for OAuth button */
function GoogleIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden>
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

type AuthViewState = 'signIn' | 'requestCode' | 'verifyAndReset' | 'success';

export default function Login() {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const redirectTo = searchParams.get('redirectTo') || '/dashboard';
  const { login } = useAuth();
  const { unclaim } = useAnimationCoordinator();
  const navigate = useNavigate();

  // State Machine
  const [viewState, setViewState] = useState<AuthViewState>('signIn');

  // Form Fields
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // OTP & Reset Fields
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Status & Feedback
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [infoMessage, setInfoMessage] = useState("");
  const [countdown, setCountdown] = useState(0);
  const haptics = useHaptics();

  // Auto-fill and auto-copy OTP if navigated from email reset link
  useEffect(() => {
    const urlOtp = searchParams.get('otp');
    const urlEmail = searchParams.get('email');
    const autoCopy = searchParams.get('autocopy') === 'true';

    if (urlEmail) {
      setEmail(urlEmail);
    }

    if (urlOtp && isValidOtp(urlOtp)) {
      setOtp(urlOtp);
      setViewState('verifyAndReset');
      setError("");

      if (autoCopy && typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(urlOtp).then(() => {
          setInfoMessage(t("auth.otpAutoCopied", "Verification code auto-filled and copied to clipboard!"));
          haptics.success?.();
        }).catch(() => {
          setInfoMessage(t("auth.otpAutoFilled", "Verification code auto-filled from email!"));
        });
      } else {
        setInfoMessage(t("auth.otpAutoFilled", "Verification code auto-filled from email!"));
      }
    }
  }, [searchParams]);

  // Cooldown countdown timer for OTP resend
  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setInterval(() => {
      setCountdown((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [countdown]);

  // Determine stage for dynamic artwork & background aura
  const currentStage: AuthStage =
    viewState === 'signIn'
      ? 'login'
      : viewState === 'requestCode'
      ? 'forgot'
      : viewState === 'verifyAndReset'
      ? 'otp'
      : 'login';

  const { setStage: setContextStage } = useAuthStage();

  useEffect(() => {
    setContextStage(currentStage);
  }, [currentStage, setContextStage]);

  // Register the Amana emblem as the "go home" action
  const { setOnLogoClick } = useAuthStage();
  const handleBackButtonClick = useCallback(() => {
    unclaim();
    void playFadeTransition(() => {
      navigate('/');
    });
  }, [unclaim, navigate]);
  const handleGoHome = handleBackButtonClick;

  useEffect(() => {
    setOnLogoClick(handleGoHome);
    return () => setOnLogoClick(undefined);
  }, [setOnLogoClick, handleGoHome]);

  // Handle Google OAuth
  const handleGoogleLogin = () => {
    localStorage.setItem('redirectTo', redirectTo);
    const apiOrigin = import.meta.env.VITE_API_URL || '';
    window.location.assign(`${apiOrigin}/api/auth/google`);
  };

  // View state navigation
  const handleGoToForgotPassword = () => {
    setError("");
    setInfoMessage("");
    setViewState('requestCode');
  };

  const handleBackToSignIn = () => {
    setError("");
    setInfoMessage("");
    setViewState('signIn');
  };

  // Submit Sign In
  const handleSignInSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setInfoMessage("");

    if (!isValidEmail(email)) {
      setError(t("auth.invalidEmail", "Please enter a valid email address"));
      return;
    }

    if (!password) {
      setError(t("auth.passwordRequired", "Password is required"));
      return;
    }

    setIsLoading(true);
    try {
      (window as any).__isTransitioning = true;
      await login({ email, password });

      const storedUser = JSON.parse(localStorage.getItem('user') || '{}');
      const user = storedUser?.user || storedUser;
      const roles: string[] = user?.roles || (user?.role ? [user.role] : []);
      const isAdmin = roles.some((role: string) =>
        ['super_admin', 'program_coordinator', 'finance_officer', 'field_officer', 'communication_officer'].includes(role)
      );

      const isPaymentTarget = /^\/(?:payment|donate)(?:[/?#]|$)/.test(redirectTo);
      if (isPaymentTarget) {
        if (shouldPlayNoveltyOnLogin('payment')) {
          markPaymentTransitionSeen();
          markLoggedIn();
          await playToPayment(() => navigate(redirectTo, { replace: true }));
        } else {
          markLoggedIn();
          await playFadeTransition(() => navigate(redirectTo, { replace: true }));
        }
      } else {
        if (shouldPlayNoveltyOnLogin('dashboard')) {
          markDashboardTransitionSeen();
          markLoggedIn();
          await playSignIn(() => navigate(redirectTo || "/dashboard", { replace: true }));
        } else {
          markLoggedIn();
          await playFadeTransition(() => navigate(redirectTo || "/dashboard", { replace: true }));
        }
      }
    } catch (err: any) {
      setError(err.response?.data?.message || t("auth.loginFailed", "Invalid email or password"));
    } finally {
      (window as any).__isTransitioning = false;
      setIsLoading(false);
    }
  };

  // Request Reset Code
  const handleRequestCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setInfoMessage("");

    if (!isValidEmail(email)) {
      setError(t("auth.invalidEmail", "Please enter a valid email address"));
      return;
    }

    setIsLoading(true);
    try {
      const res = await authApi.forgotPassword({ email });
      setCountdown(60);
      setOtp("");
      if (res?.data?.message) {
        setInfoMessage(res.data.message);
      }
      setViewState('verifyAndReset');
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || "Failed to send verification code");
    } finally {
      setIsLoading(false);
    }
  };

  // Resend OTP Code
  const handleResendCode = async () => {
    if (countdown > 0 || isLoading) return;
    setError("");
    setInfoMessage("");
    setIsLoading(true);

    try {
      await authApi.forgotPassword({ email });
      setCountdown(60);
      setInfoMessage(t("auth.codeResent", "A new verification code has been sent."));
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || "Failed to resend code");
    } finally {
      setIsLoading(false);
    }
  };

  // Reset Password Submit
  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setInfoMessage("");

    if (!isValidOtp(otp)) {
      setError(t("auth.otpMustBe6Digits", "Verification code must be 6 digits"));
      return;
    }

    const validation = validateNewPassword(newPassword, confirmPassword);
    if (!validation.valid) {
      setError(validation.error || t("auth.passwordsNoMatch", "Passwords do not match"));
      return;
    }

    setIsLoading(true);
    try {
      await authApi.resetPassword({ email, otp, newPassword });
      setViewState('success');
      setPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || t("auth.invalidOtp", "Invalid or expired verification code"));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    // <div className="w-full flex flex-col justify-between h-full py-1 sm:py-2">
    <div className="w-full flex flex-col justify-between h-full py-1 sm:py-2 px-3">
        {/* ── Keyed Form Transition Viewport (Awwwards 60fps GPU enter animation) ─────────── */}
        {/* <div key={viewState} className="animate-auth-form-enter flex-1 flex flex-col justify-between overflow-hidden"> */}
        <div key={viewState} className="animate-auth-form-enter flex-1 flex flex-col justify-between overflow-hidden -mx-2 px-2 -my-2 py-2">
          <div>
            {/* Dynamic View Titles */}
          {viewState === 'signIn' && (
            <div className="mt-2 mb-3 sm:mb-4">
              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-neutral-900 dark:text-white">
                Log in
              </h1>
              <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 mt-1">
                Don't have an account?{" "}
                <Link
                  to={redirectTo !== '/dashboard' ? `/signup?redirectTo=${encodeURIComponent(redirectTo)}` : "/signup"}
                  className="underline font-semibold text-neutral-900 dark:text-white hover:opacity-80 transition-opacity"
                >
                  Create an Account
                </Link>
              </p>
            </div>
          )}

          {viewState === 'requestCode' && (
            <div className="mt-1 mb-3 sm:mb-4">
              <button
                type="button"
                onClick={handleBackToSignIn}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white transition-colors mb-1.5 group active:scale-[0.98]"
              >
                <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-0.5" />
                <span>Back to Log in</span>
              </button>
              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-neutral-900 dark:text-white">
                Forgot Password
              </h1>
              <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 mt-1">
                We'll send a verification code to your email address
              </p>
            </div>
          )}

          {viewState === 'verifyAndReset' && (
            <div className="mt-1 mb-3 sm:mb-4">
              <button
                type="button"
                onClick={() => { setError(""); setInfoMessage(""); setViewState('requestCode'); }}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white transition-colors mb-1.5 group active:scale-[0.98]"
              >
                <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-0.5" />
                <span>Change email</span>
              </button>
              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-neutral-900 dark:text-white">
                Verification Code
              </h1>
              <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 mt-1">
                We sent a 6-digit code to{" "}
                <span className="font-semibold text-neutral-900 dark:text-white break-all">{email}</span>
              </p>
            </div>
          )}

          {viewState === 'success' && (
            <div className="mt-2 mb-3 sm:mb-4">
              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-neutral-900 dark:text-white">
                Password Reset
              </h1>
              <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 mt-1">
                Your password has been successfully updated
              </p>
            </div>
          )}
        </div>

        {/* ── Alerts & Error Feedback ─────────── */}
        {error && (
          <Alert variant="destructive" className="py-2 px-3 text-xs mb-2 rounded-xl">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {infoMessage && (
          <Alert className="border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-xs py-2 px-3 mb-2 rounded-xl">
            <CheckCircle2 className="h-3.5 w-3.5 mr-1.5 inline" />
            <AlertDescription className="inline">{infoMessage}</AlertDescription>
          </Alert>
        )}

        {/* ── View 1: Main Sign In Form ─────────── */}
        {viewState === 'signIn' && (
          <form onSubmit={handleSignInSubmit} className="space-y-3 sm:space-y-3.5 flex-1 flex flex-col justify-center">
            {/* Email Address Pill Input */}
            <div className="space-y-1">
              <label
                htmlFor="login-email"
                className="text-xs font-normal text-neutral-700 dark:text-neutral-300 block"
              >
                Email Address
              </label>
              <input
                id="login-email"
                type="email"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={isLoading}
                className="w-full h-11 px-5 rounded-full border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900/60 text-sm text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-1.5 focus:ring-neutral-900 dark:focus:ring-white transition-all"
              />
            </div>

            {/* Password Pill Input with Right Eye Toggle */}
            <div className="space-y-1">
              <label
                htmlFor="login-password"
                className="text-xs font-normal text-neutral-700 dark:text-neutral-300 block"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  disabled={isLoading}
                  className="w-full h-11 pl-5 pr-11 rounded-full border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900/60 text-sm text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-1.5 focus:ring-neutral-900 dark:focus:ring-white transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 transition-colors focus:outline-none"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              {/* Right-aligned Forgot Password Link */}
              <div className="text-right pt-0.5">
                <button
                  type="button"
                  onClick={handleGoToForgotPassword}
                  className="text-xs font-semibold text-neutral-900 dark:text-neutral-200 underline hover:opacity-80 transition-opacity"
                >
                  Forgot Password?
                </button>
              </div>
            </div>

            {/* Solid Black Pill Button: Log in */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full h-11 rounded-full bg-black hover:bg-neutral-800 dark:bg-white dark:text-black dark:hover:bg-neutral-200 text-white font-medium text-sm active:scale-[0.98] transition-all shadow-sm flex items-center justify-center mt-2 disabled:opacity-50"
            >
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Log in"}
            </button>

            {/* Divider */}
            <div className="relative my-2.5 flex items-center justify-center">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-neutral-200 dark:border-neutral-800" />
              </div>
              <span className="relative bg-white dark:bg-[#0E1317] px-3 text-xs text-neutral-400">
                or
              </span>
            </div>

            {/* Google Pill Button */}
            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={isLoading}
              className="w-full h-10 rounded-full border border-neutral-300 dark:border-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-800/60 active:scale-[0.98] flex items-center justify-center gap-2 text-xs font-medium text-neutral-800 dark:text-neutral-200 transition-all"
            >
              <GoogleIcon className="w-4 h-4" />
              <span>Continue with Google</span>
            </button>
          </form>
        )}

        {/* ── View 2: Forgot Password (Request Code) ─────────── */}
        {viewState === 'requestCode' && (
          <form onSubmit={handleRequestCode} className="space-y-4 flex-1 flex flex-col justify-center">
            <div className="space-y-1">
              <label
                htmlFor="forgot-email"
                className="text-xs font-normal text-neutral-700 dark:text-neutral-300 block"
              >
                Email Address
              </label>
              <input
                id="forgot-email"
                type="email"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={isLoading}
                className="w-full h-11 px-5 rounded-full border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900/60 text-sm text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-1.5 focus:ring-neutral-900 dark:focus:ring-white transition-all"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full h-11 rounded-full bg-black hover:bg-neutral-800 dark:bg-white dark:text-black dark:hover:bg-neutral-200 text-white font-medium text-sm active:scale-[0.98] transition-all shadow-sm flex items-center justify-center mt-2 disabled:opacity-50"
            >
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Send Verification Code"}
            </button>
          </form>
        )}

        {/* ── View 3: Verification Code & Password Reset ─────────── */}
        {viewState === 'verifyAndReset' && (
          <form onSubmit={handleResetPassword} className="space-y-3 flex-1 flex flex-col justify-center">
            {/* 6-Slot OTP Code Input */}
            <div className="space-y-1.5">
              <label className="text-xs font-normal text-neutral-700 dark:text-neutral-300 block text-center">
                Enter 6-Digit Code
              </label>
              <div className="flex items-center justify-center">
                <InputOTP
                  maxLength={6}
                  value={otp}
                  onChange={setOtp}
                  disabled={isLoading}
                >
                  <InputOTPGroup className="gap-2">
                    <InputOTPSlot index={0} className="w-10 h-11 rounded-2xl border border-neutral-300 dark:border-neutral-700 text-base font-semibold" />
                    <InputOTPSlot index={1} className="w-10 h-11 rounded-2xl border border-neutral-300 dark:border-neutral-700 text-base font-semibold" />
                    <InputOTPSlot index={2} className="w-10 h-11 rounded-2xl border border-neutral-300 dark:border-neutral-700 text-base font-semibold" />
                    <InputOTPSlot index={3} className="w-10 h-11 rounded-2xl border border-neutral-300 dark:border-neutral-700 text-base font-semibold" />
                    <InputOTPSlot index={4} className="w-10 h-11 rounded-2xl border border-neutral-300 dark:border-neutral-700 text-base font-semibold" />
                    <InputOTPSlot index={5} className="w-10 h-11 rounded-2xl border border-neutral-300 dark:border-neutral-700 text-base font-semibold" />
                  </InputOTPGroup>
                </InputOTP>
              </div>

              <div className="text-center mt-1.5 space-y-0.5">
                <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                  {t("auth.checkInboxNotice", "Check your inbox for the 6-digit verification code")}
                </p>
                <p className="text-[10px] text-amber-600/90 dark:text-amber-400/90">
                  {t("auth.checkSpamNotice", "Don't see it? Check your Spam or Junk folder.")}
                </p>
              </div>

              {/* Right-aligned countdown matching mockup */}
              <div className="text-right text-xs text-neutral-500 dark:text-neutral-400 pt-1">
                {countdown > 0 ? (
                  <span>
                    Resend Code in: <span className="font-semibold text-neutral-900 dark:text-white">{formatSeconds(countdown)}</span>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={handleResendCode}
                    disabled={isLoading}
                    className="font-semibold text-neutral-900 dark:text-white underline hover:opacity-80 transition-opacity"
                  >
                    Resend Code
                  </button>
                )}
              </div>
            </div>

            {/* New Password */}
            <div className="space-y-1">
              <label
                htmlFor="reset-new-password"
                className="text-xs font-normal text-neutral-700 dark:text-neutral-300 block"
              >
                New Password
              </label>
              <div className="relative">
                <input
                  id="reset-new-password"
                  type={showNewPassword ? "text" : "password"}
                  placeholder="New password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  disabled={isLoading}
                  className="w-full h-10 pl-5 pr-11 rounded-full border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900/60 text-xs sm:text-sm text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-1.5 focus:ring-neutral-900 dark:focus:ring-white transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200"
                >
                  {showNewPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            {/* Confirm New Password */}
            <div className="space-y-1">
              <label
                htmlFor="reset-confirm-password"
                className="text-xs font-normal text-neutral-700 dark:text-neutral-300 block"
              >
                Confirm Password
              </label>
              <div className="relative">
                <input
                  id="reset-confirm-password"
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Confirm password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  disabled={isLoading}
                  className="w-full h-10 pl-5 pr-11 rounded-full border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900/60 text-xs sm:text-sm text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-1.5 focus:ring-neutral-900 dark:focus:ring-white transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200"
                >
                  {showConfirmPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full h-11 rounded-full bg-black hover:bg-neutral-800 dark:bg-white dark:text-black dark:hover:bg-neutral-200 text-white font-medium text-sm active:scale-[0.98] transition-all shadow-sm flex items-center justify-center mt-2 disabled:opacity-50"
            >
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Verify Code & Reset"}
            </button>
          </form>
        )}

        {/* ── View 4: Success View ─────────── */}
        {viewState === 'success' && (
          <div className="space-y-4 flex-1 flex flex-col justify-center items-center text-center py-4">
            <div className="w-14 h-14 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <p className="text-sm text-neutral-600 dark:text-neutral-400 max-w-xs">
              You can now log in with your updated credentials.
            </p>
            <button
              type="button"
              onClick={handleBackToSignIn}
              className="w-full h-11 rounded-full bg-black hover:bg-neutral-800 dark:bg-white dark:text-black dark:hover:bg-neutral-200 text-white font-medium text-sm active:scale-[0.98] transition-all shadow-sm flex items-center justify-center mt-2"
            >
              Back to Log in
            </button>
          </div>
        )}
        </div>
      </div>
  );
}
