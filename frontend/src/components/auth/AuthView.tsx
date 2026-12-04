"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  ShieldCheck,
  User,
  UserPlus,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  STATIC_ADMIN_CREDENTIALS,
  STATIC_CUSTOMER_CREDENTIALS,
  useAuth,
} from "@/lib/auth";
import { useLanguage } from "@/lib/i18n";

export type AuthMode = "signin" | "signup";

export function AuthView({ initialMode = "signin" }: { initialMode?: AuthMode }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { lang, t } = useLanguage();
  const { user, signIn, signUp, signOut } = useAuth();

  const nextParam = searchParams.get("next");
  const safeNext =
    nextParam && nextParam.startsWith("/") && !nextParam.startsWith("//")
      ? nextParam
      : null;

  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [name, setName] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const navigateAfterLogin = (role: "admin" | "customer") => {
    if (role === "admin") {
      router.push(safeNext ?? "/lender");
      return;
    }
    if (safeNext && !safeNext.startsWith("/lender")) {
      router.push(safeNext);
      return;
    }
    router.push("/dashboard");
  };

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setError(null);
  };

  const handleSignInSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = signIn(identifier, password, lang);
    if (!res.ok || !res.user) {
      setError(
        res.error ??
          t(
            "সাইন ইন করা যায়নি। তথ্য ঠিক আছে কিনা দেখুন।",
            "Could not sign in. Please check your details."
          )
      );
      return;
    }
    toast.success(
      res.user.role === "admin"
        ? t("অ্যাডমিন হিসেবে সাইন ইন হয়েছে।", "Signed in as Admin.")
        : t("সাইন ইন সফল হয়েছে।", "Signed in successfully.")
    );
    navigateAfterLogin(res.user.role);
  };

  const handleSignUpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password.trim() !== confirmPassword.trim()) {
      setError(
        t(
          "দুই জায়গার পাসওয়ার্ড এক হয়নি। অনুগ্রহ করে একই পাসওয়ার্ড দিন।",
          "Passwords do not match. Please enter the same password."
        )
      );
      return;
    }

    const res = signUp({
      name,
      identifier,
      password,
      lang,
    });

    if (!res.ok) {
      setError(
        res.error ??
          t("নতুন অ্যাকাউন্ট খোলা যায়নি।", "Could not create account.")
      );
      return;
    }

    toast.success(
      t(
        "আপনার নতুন অ্যাকাউন্ট তৈরি হয়েছে!",
        "Your account has been created!"
      )
    );
    router.push("/dashboard");
  };

  const handleQuickLogin = (role: "admin" | "customer") => {
    const creds =
      role === "admin" ? STATIC_ADMIN_CREDENTIALS : STATIC_CUSTOMER_CREDENTIALS;
    setMode("signin");
    setIdentifier(creds.email);
    setPassword(creds.password);
    setError(null);
    const res = signIn(creds.email, creds.password, lang);
    if (res.ok && res.user) {
      toast.success(
        role === "admin"
          ? t(
              "অ্যাডমিন হিসেবে প্রবেশ সফল—এখন ফিল্ড পোর্টালসহ সব সুবিধা দেখতে পাবেন।",
              "Signed in as Admin — all features and Field Portal are unlocked."
            )
          : t("গ্রাহক হিসেবে প্রবেশ সফল হয়েছে।", "Signed in as Customer.")
      );
      navigateAfterLogin(res.user.role);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="mb-8 space-y-1.5">
        <p className="text-xs font-medium text-slate-600">
          {t(
            "ঋণবন্ধু অ্যাকাউন্ট · নিরাপদ ও সহজ প্রবেশ",
            "RinBondhu Account · Simple & Secure Access"
          )}
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
          {mode === "signin"
            ? t("আপনার অ্যাকাউন্টে সাইন ইন করুন", "Sign in to RinBondhu")
            : t("নতুন গ্রাহক অ্যাকাউন্ট খুলুন", "Create Your Account")}
        </h1>
        <p className="max-w-2xl text-sm text-slate-600">
          {t(
            "গ্রাহক হিসেবে নিজের লোন যাচাই ও আবেদন করুন, অথবা অ্যাডমিন লগইন দিয়ে ফিল্ড পোর্টালসহ সব সুবিধা দেখুন।",
            "Check loans and apply as a customer, or sign in as Admin to access the Field Portal and all features."
          )}
        </p>
      </div>

      {user && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-emerald-200 bg-white px-5 py-4">
          <div className="space-y-0.5 text-sm">
            <p className="font-semibold text-slate-900">
              {t("আপনি এখন লগইন অবস্থায় আছেন:", "Currently signed in as:")}{" "}
              <span>{lang === "en" ? user.name_en ?? user.name : user.name}</span>
            </p>
            <p className="text-xs text-slate-600">
              {t("অ্যাকাউন্টের ধরন:", "Role:")}{" "}
              {user.role === "admin"
                ? t("অ্যাডমিন (সব সুবিধা ও ফিল্ড পোর্টাল)", "Admin (All Features & Field Portal)")
                : t("গ্রাহক (উদ্যোক্তা)", "Customer (Borrower)")}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button
              type="button"
              onClick={() => navigateAfterLogin(user.role)}
              className="h-10 px-4 text-xs font-semibold"
            >
              <span>
                {user.role === "admin"
                  ? t("ফিল্ড পোর্টালে যান", "Open Field Portal")
                  : t("ড্যাশবোর্ডে যান", "Go to Dashboard")}
              </span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                signOut();
                toast.success(t("সাইন আউট সম্পন্ন হয়েছে।", "Signed out."));
              }}
              className="h-10 px-4 text-xs font-semibold"
            >
              {t("লগআউট", "Sign Out")}
            </Button>
          </div>
        </div>
      )}

      <div className="grid items-stretch gap-6 lg:grid-cols-12">
        {/* Left: Unified Sign In / Sign Up Card */}
        <div className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 flex flex-col justify-between">
          <div className="space-y-5">
            {/* Single unified mode switcher */}
            <div
              role="tablist"
              aria-label={t("সাইন ইন বা নতুন অ্যাকাউন্ট বাছাই করুন", "Choose sign in or create account")}
              className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === "signin"}
                onClick={() => switchMode("signin")}
                className={`h-10 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                  mode === "signin"
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {t("সাইন ইন", "Sign In")}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === "signup"}
                onClick={() => switchMode("signup")}
                className={`h-10 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                  mode === "signup"
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {t("নতুন অ্যাকাউন্ট", "Create Account")}
              </button>
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-800"
              >
                {error}
              </div>
            )}

            {mode === "signin" ? (
              <form onSubmit={handleSignInSubmit} className="space-y-4" noValidate>
                <div className="space-y-1">
                  <h2 className="text-lg font-bold text-slate-900">
                    {t("ইমেইল বা মোবাইল দিয়ে ঢুকুন", "Enter Your Credentials")}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {t(
                      "আগে অ্যাকাউন্ট খোলা থাকলে নিচের ঘরে তথ্য দিন।",
                      "Use your registered email or mobile number and password."
                    )}
                  </p>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="auth-signin-identifier"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    {t("ইমেইল বা মোবাইল নম্বর", "Email or Mobile Number")}
                  </label>
                  <Input
                    id="auth-signin-identifier"
                    type="text"
                    autoComplete="username"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder={t(
                      "admin@rinbondhu.bd বা 017XXXXXXXX",
                      "admin@rinbondhu.bd or 017XXXXXXXX"
                    )}
                    className="h-11"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="auth-signin-password"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    {t("পাসওয়ার্ড", "Password")}
                  </label>
                  <div className="relative">
                    <Input
                      id="auth-signin-password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="h-11 pr-10"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:text-slate-800"
                      aria-label={
                        showPassword
                          ? t("পাসওয়ার্ড লুকান", "Hide password")
                          : t("পাসওয়ার্ড দেখুন", "Show password")
                      }
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Eye className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>

                <Button
                  type="submit"
                  className="h-11 w-full text-sm font-semibold"
                >
                  <Lock className="h-4 w-4" aria-hidden="true" />
                  <span>{t("সাইন ইন করুন", "Sign In")}</span>
                </Button>
              </form>
            ) : (
              <form onSubmit={handleSignUpSubmit} className="space-y-4" noValidate>
                <div className="space-y-1">
                  <h2 className="text-lg font-bold text-slate-900">
                    {t("নতুন গ্রাহক হিসেবে নাম লেখান", "Register as a Borrower")}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {t(
                      "অ্যাকাউন্ট খোলার সাথে সাথেই আপনার লোন ড্যাশবোর্ডে যেতে পারবেন।",
                      "You will be signed in immediately after creating your account."
                    )}
                  </p>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="auth-signup-name"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    {t("আপনার পূর্ণ নাম", "Full Name")}
                  </label>
                  <Input
                    id="auth-signup-name"
                    type="text"
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={t("যেমন: মোঃ রহিম উদ্দিন", "e.g., Md. Rahim Uddin")}
                    className="h-11"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="auth-signup-identifier"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    {t("ইমেইল বা মোবাইল নম্বর", "Email or Mobile Number")}
                  </label>
                  <Input
                    id="auth-signup-identifier"
                    type="text"
                    autoComplete="username"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder={t(
                      "you@example.com বা 017XXXXXXXX",
                      "you@example.com or 017XXXXXXXX"
                    )}
                    className="h-11"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="auth-signup-password"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    {t("পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর)", "Password (min. 6 characters)")}
                  </label>
                  <div className="relative">
                    <Input
                      id="auth-signup-password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••"
                      className="h-11 pr-10"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:text-slate-800"
                      aria-label={
                        showPassword
                          ? t("পাসওয়ার্ড লুকান", "Hide password")
                          : t("পাসওয়ার্ড দেখুন", "Show password")
                      }
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Eye className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="auth-signup-confirm"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    {t("পাসওয়ার্ড আবার দিন", "Confirm Password")}
                  </label>
                  <Input
                    id="auth-signup-confirm"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••"
                    className="h-11"
                    required
                  />
                </div>

                <Button
                  type="submit"
                  className="h-11 w-full text-sm font-semibold"
                >
                  <UserPlus className="h-4 w-4" aria-hidden="true" />
                  <span>{t("নতুন অ্যাকাউন্ট তৈরি করুন", "Create Account")}</span>
                </Button>
              </form>
            )}
          </div>

          <div className="mt-6 border-t border-slate-100 pt-4 flex items-center justify-between text-xs text-slate-600">
            <span>
              {mode === "signin"
                ? t("এখনো অ্যাকাউন্ট নেই?", "Need a new account?")
                : t("আগেই অ্যাকাউন্ট খুলেছেন?", "Already have an account?")}
            </span>
            <button
              type="button"
              onClick={() => switchMode(mode === "signin" ? "signup" : "signin")}
              className="font-semibold text-primary hover:underline"
            >
              {mode === "signin"
                ? t("নতুন অ্যাকাউন্ট খুলুন →", "Create Account →")
                : t("সাইন ইন করুন →", "Sign In →")}
            </button>
          </div>
        </div>

        {/* Right: Static Admin & Customer Quick Access */}
        <div className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-5">
            <div className="space-y-1 border-b border-slate-100 pb-4">
              <h2 className="text-lg font-bold text-slate-900">
                {t("অ্যাডমিন ও ডেমো প্রবেশাধিকার", "Admin & Demo Access")}
              </h2>
              <p className="text-xs text-slate-500">
                {t(
                  "ব্যাংক/এনজিও কর্মকর্তা কিংবা অনুমোদিত টিম সদস্যরা নিচের স্ট্যাটিক তথ্য দিয়ে সরাসরি প্রবেশ করতে পারবেন।",
                  "Authorized bank/NGO coordinators and reviewers can use these ready credentials to test both views."
                )}
              </p>
            </div>

            {/* Static Admin Credentials Block */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <ShieldCheck className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
                <span>
                  {t(
                    "অ্যাডমিন লগইন (ফিল্ড পোর্টালসহ সব সুবিধা)",
                    "Admin Login (All Features + Field Portal)"
                  )}
                </span>
              </div>
              <p className="text-xs leading-relaxed text-slate-600">
                {t(
                  "সাধারণ গ্রাহক ফিল্ড পোর্টাল (যাচাইকৃত ঋণগ্রহীতা তালিকা) দেখতে পান না। অ্যাডমিন হিসেবে ঢুকলে ফিল্ড পোর্টালসহ পুরো সিস্টেম দেখতে পাবেন।",
                  "Regular customers cannot view the Field Portal (Verified Borrower Lead Dashboard). Signing in as Admin unlocks all features."
                )}
              </p>
              <div className="rounded-lg bg-slate-50 px-4 py-3 text-xs space-y-1 font-mono text-slate-800">
                <div>
                  <span className="text-slate-500">Email: </span>
                  <span className="font-semibold">{STATIC_ADMIN_CREDENTIALS.email}</span>
                </div>
                <div>
                  <span className="text-slate-500">Password: </span>
                  <span className="font-semibold">{STATIC_ADMIN_CREDENTIALS.password}</span>
                </div>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <Button
                  type="button"
                  onClick={() => handleQuickLogin("admin")}
                  className="h-10 px-4 text-xs font-semibold"
                >
                  <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t("অ্যাডমিন হিসেবে ঢুকুন", "Sign In as Admin")}</span>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setMode("signin");
                    setIdentifier(STATIC_ADMIN_CREDENTIALS.email);
                    setPassword(STATIC_ADMIN_CREDENTIALS.password);
                    setError(null);
                  }}
                  className="h-10 px-4 text-xs font-semibold"
                >
                  {t("ঘরে বসান", "Fill Form")}
                </Button>
              </div>
            </div>

            <div className="border-t border-slate-100 pt-5 space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <User className="h-4 w-4 text-slate-700 shrink-0" aria-hidden="true" />
                <span>
                  {t(
                    "গ্রাহক লগইন (শুধু ঋণগ্রহীতার সুবিধা)",
                    "Demo Customer Login (Borrower View Only)"
                  )}
                </span>
              </div>
              <p className="text-xs leading-relaxed text-slate-600">
                {t(
                  "গ্রাহক অ্যাকাউন্টে AI লোন উপদেষ্টা, কিস্তি ও যোগ্যতা, তুলনা ও আবেদন খোলা থাকে—কিন্তু ফিল্ড পোর্টাল লুকানো থাকে।",
                  "Customer accounts see AI Advisor, EMI & Eligibility, Compare, and Apply—with the Field Portal hidden."
                )}
              </p>
              <div className="rounded-lg bg-slate-50 px-4 py-3 text-xs space-y-1 font-mono text-slate-800">
                <div>
                  <span className="text-slate-500">Email: </span>
                  <span className="font-semibold">{STATIC_CUSTOMER_CREDENTIALS.email}</span>
                </div>
                <div>
                  <span className="text-slate-500">Password: </span>
                  <span className="font-semibold">{STATIC_CUSTOMER_CREDENTIALS.password}</span>
                </div>
              </div>
              <Button
                type="button"
                variant="outline"
                onClick={() => handleQuickLogin("customer")}
                className="h-10 px-4 text-xs font-semibold"
              >
                <span>{t("গ্রাহক হিসেবে ঢুকুন", "Sign In as Customer")}</span>
              </Button>
            </div>
          </div>

          <div className="border-t border-slate-100 pt-4 flex items-center justify-between text-xs">
            <span className="text-slate-500">
              {t("সব সুবিধা কীভাবে কাজ করে জানতে চান?", "Want to see how every feature works?")}
            </span>
            <Link
              href="/features"
              className="font-semibold text-primary hover:underline whitespace-nowrap"
            >
              {t("ব্যবহার নির্দেশিকা দেখুন →", "Feature Guide →")}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
