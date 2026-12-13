
"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
export default function LoginPage() {
  const supabase = createClient();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [supportOpen, setSupportOpen] = useState(false);


async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
  e.preventDefault();
  setLoading(true);
  setError("");

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    setError(error.message);
    setLoading(false);
    return;
  }

  const user = data.user;

  // NIS access is granted only through trusted app_metadata.
  const nisRole = user.app_metadata?.nis_role;

  if (["officer", "reviewer", "approver", "admin"].includes(nisRole)) {
    window.location.href = "/portal/index.html";
    return;
  }

  // Check the company's NIS approval status.
  const { data: profile, error: profileError } = await supabase
    .from("company_profiles")
    .select("account_status")
    .eq("created_by", user.id)
    .maybeSingle();

  if (profileError || !profile) {
    await supabase.auth.signOut();
    setError("Your company profile could not be verified. Please contact NIS support.");
    setLoading(false);
    return;
  }

  if (profile.account_status !== "active") {
    await supabase.auth.signOut();

    const statusMessage =
      profile.account_status === "pending_review"
        ? "Your account is awaiting NIS approval."
        : profile.account_status === "rejected"
        ? "Your account application was rejected. Please contact NIS support."
        : "Your account is not active. Please contact NIS support.";

    setError(statusMessage);
    setLoading(false);
    return;
  }

  window.location.href = "/portal/index.html";
}


  async function handleForgotPassword() {
    if (!email) {
      setError("Enter your email address first to reset your password.");
      return;
    }

    setError("");

 const { error } = await supabase.auth.resetPasswordForEmail(email, {
  redirectTo: `${window.location.origin}/reset-password`,
});

    if (error) {
      setError(error.message);
    } else {
      setError("Password reset instructions have been sent if this email is registered.");
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center bg-white px-6 py-12">
      <div className="w-full max-w-2xl">

        <div className="mb-12 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#087348] text-xl font-bold text-white">
            NIS
          </div>

          <h1 className="text-2xl font-bold text-[#087348]">
            Nigeria Immigration Service
          </h1>

          <p className="mt-2 text-slate-500">
            Monthly Returns Portal
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-7">

          <div>
            <label className="mb-2 block text-lg text-slate-600">
              Email
            </label>

            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              className="w-full rounded-xl border-4 border-[#43bd83] bg-white px-6 py-4 text-lg text-slate-800 outline-none focus:border-[#087348]"
            />
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="text-lg text-slate-600">
                Password
              </label>

              <button
                type="button"
                onClick={handleForgotPassword}
                className="text-lg text-[#087348] hover:underline"
              >
                Forgot Password?
              </button>
            </div>

            <div className="flex overflow-hidden rounded-xl border-4 border-[#43bd83]">
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="min-w-0 flex-1 px-6 py-4 text-lg text-slate-800 outline-none"
              />

              <button
  type="button"
  onClick={() => setShowPassword(!showPassword)}
  className="border-l-4 border-[#43bd83] px-5 text-sm font-semibold text-[#087348] hover:bg-emerald-50"
              >
{showPassword ? (
  <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
) : (
  <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="m3 3 18 18" />
    <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
    <path d="M9.9 5.2A11 11 0 0 1 12 5c6.4 0 10 7 10 7a14 14 0 0 1-3 3.8" />
    <path d="M6.2 6.2C3.5 8 2 12 2 12s3.6 7 10 7c1.5 0 2.8-.4 4-1" />
  </svg>
)}              </button>
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-4 text-lg text-slate-600">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="h-6 w-6 accent-[#087348]"
            />
            Remember Me
          </label>

          {error && (
            <p className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#087c36] px-6 py-5 text-xl font-bold text-white shadow-lg transition hover:bg-[#063b2b] disabled:opacity-60"
          >
            {loading ? "Signing in..." : "Sign in"}
          </button>

          <p className="pt-1 text-center text-lg text-slate-500">
            New on our platform?{" "}
            <Link
              href="/register"
              className="font-medium text-[#087348] hover:underline"
            >
              Create an account
            </Link>
          </p>

        </form>
      </div>

      <div className="fixed bottom-6 right-6">
        {supportOpen && (
          <div className="mb-3 w-64 rounded-xl border border-slate-200 bg-white p-4 shadow-xl">
            <p className="font-semibold text-[#063b2b]">Contact Support</p>
            <p className="mt-2 text-sm text-slate-600">
              Please contact the authorised NIS portal support desk for assistance.
            </p>
            <button
              onClick={() => setSupportOpen(false)}
              className="mt-3 text-sm font-semibold text-[#087348]"
            >
              Close
            </button>
          </div>
        )}

        <button
          onClick={() => setSupportOpen(!supportOpen)}
          className="rounded-full bg-red-600 px-7 py-5 text-lg font-bold text-white shadow-lg hover:bg-red-700"
        >
          ☎ Contact Support
        </button>
      </div>
    </main>
  );
}
