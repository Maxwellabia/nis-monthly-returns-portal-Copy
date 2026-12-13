
"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
function EyeIcon({ visible }: { visible: boolean }) {
  return visible ? (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round"
      strokeLinejoin="round">
      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round"
      strokeLinejoin="round">
      <path d="m3 3 18 18" />
      <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
      <path d="M9.9 5.2A11 11 0 0 1 12 5c6.4 0 10 7 10 7a14 14 0 0 1-3 3.8" />
      <path d="M6.2 6.2C3.5 8 2 12 2 12s3.6 7 10 7c1.5 0 2.8-.4 4-1" />
    </svg>
  );
}

export default function RegisterPage() {
  const supabase = createClient();

const [form, setForm] = useState({
  companyName: "",
  cacNumber: "",
  address: "",
  email: "",
  phone: "",
  contactName: "",
  contactPersonPhone: "",
  contactPersonPosition: "",
  password: "",
  confirmPassword: "",
});

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function updateField(field: string, value: string) {
    setForm((previous) => ({ ...previous, [field]: value }));
  }

  async function handleRegister(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");
    setError("");

    if (form.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError("Your passwords do not match. Please check and try again.");
      return;
    }

    setLoading(true);


const { error: registrationError } = await supabase.auth.signUp({
  email: form.email,
  password: form.password,
  options: {
    emailRedirectTo: `${window.location.origin}/auth/callback`,
    data: {
      company_name: form.companyName,
      cac_number: form.cacNumber,
      company_address: form.address,
      phone: form.phone,
      contact_name: form.contactName,
      contact_person_phone: form.contactPersonPhone,
      contact_person_position: form.contactPersonPosition,
    },
  },
});


    if (registrationError) {
      setError(registrationError.message);
      setLoading(false);
      return;
    }

    setMessage(
      "Registration received. Your account is subject to NIS verification and approval before portal access is granted."
    );

    setLoading(false);
  }

  const inputClass =
    "w-full rounded-xl border-2 border-[#43bd83] bg-white px-4 py-3 text-slate-800 outline-none focus:border-[#087348]";

  return (
    <main className="min-h-screen bg-white px-5 py-10">
      <div className="mx-auto w-full max-w-2xl rounded-xl bg-white p-6 md:p-8">

        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#087348] text-xl font-bold text-white">
            NIS
          </div>

          <h1 className="text-2xl font-bold text-[#087348]">
            Nigeria Immigration Service
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Monthly Returns Portal
          </p>
        </div>

        <h2 className="mb-2 text-xl font-bold text-slate-800">
          Create Company Account
        </h2>

        <p className="mb-6 text-sm text-slate-500">
          Enter your company's information to request portal access.
        </p>

        <form onSubmit={handleRegister} className="grid gap-5 sm:grid-cols-2">

          <div className="sm:col-span-2">
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Company Name
            </label>
            <input required value={form.companyName}
              onChange={(e) => updateField("companyName", e.target.value)}
              className={inputClass} />
          </div>

<div>
  <label className="mb-2 block text-sm font-medium text-slate-700">
    CAC Registration Number
  </label>

  <div className="flex overflow-hidden rounded-xl border-2 border-[#43bd83] focus-within:border-[#087348]">

    <input
      required
      type="text"
      inputMode="text"
      value={form.cacNumber}
      onChange={(e) =>
        updateField("cacNumber", e.target.value.replace(/[^a-zA-Z0-9]/g, "").toUpperCase())
      }
      placeholder="RC0000000"
      className="min-w-0 flex-1 px-4 py-3 text-slate-800 outline-none"
    />
  </div>
</div>

<div>
  <label className="mb-2 block text-sm font-medium text-slate-700">
    Phone Number
  </label>
  <input
    required
    type="tel"
    value={form.phone}
    onChange={(e) =>
      updateField(
        "phone",
        e.target.value.replace(/[^0-9+\-() ]/g, "")
      )
    }
    placeholder="+234 800 000 0000"
    className={inputClass}
  />
</div>

          <div className="sm:col-span-2">
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Company Address
            </label>
            <textarea required rows={3} value={form.address}
              onChange={(e) => updateField("address", e.target.value)}
              className={inputClass} />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Official Email Address
            </label>
            <input required type="email" value={form.email}
              onChange={(e) => updateField("email", e.target.value)}
              className={inputClass} />
          </div>

<div>
  <label className="mb-2 block text-sm font-medium text-slate-700">
    Contact Person's Full Name
  </label>
  <input
    required
    value={form.contactName}
    onChange={(e) =>
      updateField("contactName", e.target.value.replace(/[^\p{L}\s]/gu, ""))
    }
    placeholder="Enter full name"
    className={inputClass}
  />
</div>

<div>
  <label className="mb-2 block text-sm font-medium text-slate-700">
    Contact Person's Phone Number
  </label>
  <input
    required
    type="tel"
    value={form.contactPersonPhone}
    onChange={(e) =>
      updateField(
        "contactPersonPhone",
        e.target.value.replace(/[^0-9+\-() ]/g, "")
      )
    }
    placeholder="+234 800 000 0000"
    className={inputClass}
  />
</div>

<div>
  <label className="mb-2 block text-sm font-medium text-slate-700">
    Position in the Company
  </label>
  <input
    required
    value={form.contactPersonPosition}
    onChange={(e) =>
      updateField(
        "contactPersonPosition",
        e.target.value.replace(/[^\p{L}\s]/gu, "")
      )
    }
    placeholder="e.g. Managing Director"
    className={inputClass}
  />
</div>

          <div className="sm:col-span-2">
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Create Password
            </label>
            <div className="flex overflow-hidden rounded-xl border-2 border-[#43bd83] focus-within:border-[#087348]">
              <input required minLength={8}
                type={showPassword ? "text" : "password"}
                value={form.password}
                onChange={(e) => updateField("password", e.target.value)}
                placeholder="Minimum 8 characters"
                className="min-w-0 flex-1 px-4 py-3 text-slate-800 outline-none" />
              <button type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "View password"}
                className="px-4 text-[#087348] hover:bg-emerald-50">
                <EyeIcon visible={showPassword} />
              </button>
            </div>
          </div>

          <div className="sm:col-span-2">
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Confirm Password
            </label>
            <div className="flex overflow-hidden rounded-xl border-2 border-[#43bd83] focus-within:border-[#087348]">
              <input required minLength={8}
                type={showConfirmPassword ? "text" : "password"}
                value={form.confirmPassword}
                onChange={(e) => updateField("confirmPassword", e.target.value)}
                placeholder="Re-enter your password"
                className="min-w-0 flex-1 px-4 py-3 text-slate-800 outline-none" />
              <button type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                aria-label={showConfirmPassword ? "Hide confirm password" : "View confirm password"}
                className="px-4 text-[#087348] hover:bg-emerald-50">
                <EyeIcon visible={showConfirmPassword} />
              </button>
            </div>
          </div>

          {error && (
            <p className="sm:col-span-2 rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {error}
            </p>
          )}

          {message && (
            <p className="sm:col-span-2 rounded-lg bg-emerald-50 p-3 text-sm text-[#087348]">
              {message}
            </p>
          )}

          <button disabled={loading} type="submit"
            className="sm:col-span-2 w-full rounded-xl bg-[#087c36] px-5 py-4 font-bold text-white shadow-md hover:bg-[#063b2b] disabled:opacity-60">
            {loading ? "Submitting..." : "Create Account"}
          </button>
        </form>

        <p className="mt-7 text-center text-base text-slate-500">
          Already registered?{" "}
          <Link href="/login"
            className="font-semibold text-[#087348] hover:underline">
            Sign in
          </Link>
        </p>

        <p className="mt-5 text-center text-xs text-slate-500">
          Account access is subject to NIS verification and approval.
        </p>
      </div>
    </main>
  );
}
