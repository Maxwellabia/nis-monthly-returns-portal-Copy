
import Link from "next/link";

export default function EmailConfirmedPage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-[#eef6f1] px-6">
      <div className="w-full max-w-lg rounded-2xl bg-white p-10 text-center shadow-lg">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-green-100 text-4xl text-green-700">
          ✓
        </div>

        <h1 className="mb-4 text-3xl font-bold text-gray-900">
          Email Confirmed Successfully
        </h1>

        <p className="mb-8 text-gray-600">
          Your email address has been verified. Your company account is now
          awaiting Nigeria Immigration Service review and approval.
        </p>

        <Link
          href="/login"
          className="inline-block rounded-lg bg-green-800 px-8 py-3 font-semibold text-white hover:bg-green-900"
        >
          Continue to Sign In
        </Link>

        <p className="mt-6 text-sm text-gray-500">
          Nigeria Immigration Service
          <br />
          Monthly Expatriate Returns Portal
        </p>
      </div>
    </main>
  );
}
