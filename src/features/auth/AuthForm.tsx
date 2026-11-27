import React, { useState } from "react";
import { Eye, EyeOff, ArrowRight, CheckCircle2, AlertCircle } from "lucide-react";
import { User } from "@/types";
import { useAuthStore } from "@/stores/authStore";
import { useCartStore } from "@/stores/cartStore";
import { useWishlistStore } from "@/stores/wishlistStore";
import { api, ApiError } from "@/services/api";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

export type AuthMode = "login" | "register" | "forgot" | "reset";

interface AuthFormProps {
  initialMode?: AuthMode;
  onSuccess: (user: User) => void;
  sessionNotice?: string | null;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function AuthForm({
  initialMode = "login",
  onSuccess,
  sessionNotice,
}: AuthFormProps) {
  const { login, register, clearSessionNotice } = useAuthStore();

  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [resetToken, setResetToken] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setError(null);
    setStatusMessage(null);
    clearSessionNotice();
  };

  const getPasswordStrength = (pw: string): { valid: boolean; label: string } => {
    if (pw.length === 0) return { valid: false, label: "" };
    if (pw.length < 8) return { valid: false, label: "Use at least 8 characters" };
    const hasLetter = /[a-zA-Z]/.test(pw);
    const hasNumberOrSymbol = /[0-9!@#$%^&*(),.?":{}|<>]/.test(pw);
    if (!hasLetter || !hasNumberOrSymbol) {
      return { valid: false, label: "Include letters and at least one number or symbol" };
    }
    return { valid: true, label: "Strong password" };
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setStatusMessage(null);

    if (!EMAIL_REGEX.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    if (!password) {
      setError("Please enter your password.");
      return;
    }

    setIsLoading(true);
    try {
      const user = await login(email.trim(), password);
      // Sync guest cart and wishlist with server upon successful login
      await Promise.all([
        useCartStore.getState().syncWithBackend(),
        useWishlistStore.getState().syncWithBackend(),
      ]);
      onSuccess(user);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError("Unable to sign in right now. Verify the API server is running and try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setStatusMessage(null);

    if (fullName.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }
    if (!EMAIL_REGEX.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    const strength = getPasswordStrength(password);
    if (!strength.valid) {
      setError(strength.label || "Please choose a stronger password.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (!acceptTerms) {
      setError("Please accept the Terms of Service and Privacy Policy to continue.");
      return;
    }

    setIsLoading(true);
    try {
      const user = await register({
        fullName: fullName.trim(),
        email: email.trim(),
        password,
        role: "customer",
      });
      await Promise.all([
        useCartStore.getState().syncWithBackend(),
        useWishlistStore.getState().syncWithBackend(),
      ]);
      onSuccess(user);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError("Unable to create your account right now. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleRequestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setStatusMessage(null);

    if (!EMAIL_REGEX.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    setIsLoading(true);
    try {
      const res = await api.requestPasswordReset(email.trim());
      setStatusMessage(res.message);
      if (res.resetToken) {
        setResetToken(res.resetToken);
      }
      setMode("reset");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Unable to request password reset.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleConfirmReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!resetToken.trim()) {
      setError("Please enter your password reset token.");
      return;
    }
    const strength = getPasswordStrength(newPassword);
    if (!strength.valid) {
      setError(strength.label || "Password must be at least 8 characters with letters and a number.");
      return;
    }

    setIsLoading(true);
    try {
      const res = await api.confirmPasswordReset(resetToken.trim(), newPassword);
      setStatusMessage(res.message);
      setPassword("");
      setNewPassword("");
      setMode("login");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Invalid or expired reset token.");
    } finally {
      setIsLoading(false);
    }
  };

  const pwStrength = getPasswordStrength(password);

  return (
    <div className="w-full max-w-md mx-auto space-y-6">
      {/* Heading */}
      <div className="space-y-1.5">
        <h1 className="font-serif text-3xl text-charcoal font-normal">
          {mode === "login" && "Welcome back."}
          {mode === "register" && "Create your account."}
          {mode === "forgot" && "Reset your password."}
          {mode === "reset" && "Choose a new password."}
        </h1>
        <p className="text-xs sm:text-sm font-body text-stone-muted">
          {mode === "login" && "Sign in to continue exploring your collection."}
          {mode === "register" && "Save pieces across devices, track freight orders, and manage addresses."}
          {mode === "forgot" && "Enter your registered email to receive password reset instructions."}
          {mode === "reset" && "Enter your reset token and a strong new password."}
        </p>
      </div>

      {/* Session Expired / Informational Banners */}
      {sessionNotice && (
        <div
          role="alert"
          className="p-3 bg-amber-50 border border-amber-200 text-amber-950 text-xs rounded-sm flex items-start gap-2"
        >
          <AlertCircle className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
          <span>{sessionNotice}</span>
        </div>
      )}

      {statusMessage && (
        <div
          role="status"
          className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs rounded-sm flex items-start gap-2"
        >
          <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" />
          <span>{statusMessage}</span>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="p-3 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-sm flex items-start gap-2"
        >
          <AlertCircle className="h-4 w-4 text-rose-700 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* SIGN IN FORM */}
      {mode === "login" && (
        <form onSubmit={handleLogin} noValidate className="space-y-4">
          <Input
            label="Email Address"
            type="email"
            autoComplete="email"
            placeholder="name@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="auth-login-password"
                className="text-xs uppercase tracking-wider font-medium text-charcoal/80"
              >
                Password
              </label>
              <button
                type="button"
                onClick={() => switchMode("forgot")}
                className="text-[11px] text-stone-muted hover:text-charcoal underline underline-offset-2"
              >
                Forgot password?
              </button>
            </div>
            <div className="relative">
              <input
                id="auth-login-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="flex h-11 w-full rounded-sm border border-border bg-white pl-3.5 pr-10 py-2 text-sm text-charcoal placeholder:text-stone-muted/70 focus-visible:outline-none focus-visible:border-charcoal focus-visible:ring-1 focus-visible:ring-charcoal"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-2.5 top-2.5 p-1 text-stone-muted hover:text-charcoal"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <Button type="submit" variant="primary" size="lg" isLoading={isLoading} className="w-full gap-2">
            <span>Sign In</span>
            <ArrowRight className="h-4 w-4 stroke-[1.5]" />
          </Button>

          <div className="pt-3 border-t border-border text-xs text-stone-muted flex items-center justify-between">
            <span>New to FurniView?</span>
            <button
              type="button"
              onClick={() => switchMode("register")}
              className="font-medium text-charcoal hover:text-terracotta underline underline-offset-4"
            >
              Create an account
            </button>
          </div>

          <p className="text-[11px] font-body text-stone-muted leading-relaxed pt-1">
            Customer, studio seller, and administrator accounts sign in directly through this portal and route based on server-verified permissions.
          </p>
        </form>
      )}

      {/* REGISTRATION FORM */}
      {mode === "register" && (
        <form onSubmit={handleRegister} noValidate className="space-y-4">
          <Input
            label="Full Name"
            type="text"
            autoComplete="name"
            placeholder="Your full name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
          />

          <Input
            label="Email Address"
            type="email"
            autoComplete="email"
            placeholder="name@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <div className="space-y-1.5">
            <label
              htmlFor="auth-reg-password"
              className="text-xs uppercase tracking-wider font-medium text-charcoal/80 block"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="auth-reg-password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="Minimum 8 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="flex h-11 w-full rounded-sm border border-border bg-white pl-3.5 pr-10 py-2 text-sm text-charcoal placeholder:text-stone-muted/70 focus-visible:outline-none focus-visible:border-charcoal focus-visible:ring-1 focus-visible:ring-charcoal"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-2.5 top-2.5 p-1 text-stone-muted hover:text-charcoal"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {pwStrength.label && (
              <p className={`text-[11px] ${pwStrength.valid ? "text-emerald-700" : "text-stone-muted"}`}>
                {pwStrength.label}
              </p>
            )}
          </div>

          <Input
            label="Confirm Password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            placeholder="Re-enter password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />

          <label className="flex items-start gap-2.5 text-xs text-stone-muted cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={acceptTerms}
              onChange={(e) => setAcceptTerms(e.target.checked)}
              className="mt-0.5 rounded-sm accent-charcoal"
            />
            <span>
              I agree to the FurniView Terms of Service and Privacy Policy.
            </span>
          </label>

          <Button type="submit" variant="primary" size="lg" isLoading={isLoading} className="w-full gap-2">
            <span>Create Account</span>
            <ArrowRight className="h-4 w-4 stroke-[1.5]" />
          </Button>

          <div className="pt-3 border-t border-border text-xs text-stone-muted flex items-center justify-between">
            <span>Already have an account?</span>
            <button
              type="button"
              onClick={() => switchMode("login")}
              className="font-medium text-charcoal hover:text-terracotta underline underline-offset-4"
            >
              Sign in
            </button>
          </div>
        </form>
      )}

      {/* FORGOT PASSWORD FORM */}
      {mode === "forgot" && (
        <form onSubmit={handleRequestReset} noValidate className="space-y-4">
          <Input
            label="Registered Email"
            type="email"
            autoComplete="email"
            placeholder="name@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <Button type="submit" variant="primary" size="lg" isLoading={isLoading} className="w-full">
            Send Reset Instructions
          </Button>

          <button
            type="button"
            onClick={() => switchMode("login")}
            className="text-xs text-stone-muted hover:text-charcoal underline underline-offset-4"
          >
            Back to Sign In
          </button>
        </form>
      )}

      {/* CONFIRM RESET FORM */}
      {mode === "reset" && (
        <form onSubmit={handleConfirmReset} noValidate className="space-y-4">
          <Input
            label="Reset Token"
            type="text"
            placeholder="Paste reset token"
            value={resetToken}
            onChange={(e) => setResetToken(e.target.value)}
            required
          />

          <Input
            label="New Password"
            type="password"
            autoComplete="new-password"
            placeholder="Minimum 8 characters"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
          />

          <Button type="submit" variant="primary" size="lg" isLoading={isLoading} className="w-full">
            Update Password
          </Button>

          <button
            type="button"
            onClick={() => switchMode("login")}
            className="text-xs text-stone-muted hover:text-charcoal underline underline-offset-4"
          >
            Back to Sign In
          </button>
        </form>
      )}
    </div>
  );
}
