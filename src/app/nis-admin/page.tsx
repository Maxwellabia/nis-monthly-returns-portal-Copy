
"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
type Company = {
  id: string;
  legal_name: string;
  registration_number: string | null;
  contact_email: string;
  contact_phone: string | null;
  office_address: string | null;
  account_status: string;
  created_at: string;
};

export default function NISAdminPage() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const supabase = createClient();

  useEffect(() => {
    async function loadCompanies() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user || !["officer", "reviewer", "approver", "admin"].includes(
        user.app_metadata?.nis_role
      )) {
        window.location.href = "/login";
        return;
      }

      const { data, error } = await supabase
        .from("company_profiles")
        .select("*")
        .eq("account_status", "pending_review")
        .order("created_at", { ascending: false });

      if (error) {
        setMessage(error.message);
      } else {
        setCompanies(data || []);
      }

      setLoading(false);
    }

    loadCompanies();
  }, []);

  return (
    <main className="min-h-screen bg-[#f1f6f2] p-6">
      <header className="mb-8 rounded-xl bg-green-900 p-6 text-white">
        <h1 className="text-2xl font-bold">
          Nigeria Immigration Service
        </h1>
        <p className="mt-2 text-green-100">
          Monthly Returns Portal — Administration
        </p>
      </header>

      <section className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900">
          Company Applications
        </h2>
        <p className="text-gray-600">
          Review companies awaiting NIS approval.
        </p>
      </section>

      {loading ? (
        <p>Loading applications...</p>
      ) : message ? (
        <p className="text-red-700">{message}</p>
      ) : companies.length === 0 ? (
        <div className="rounded-xl bg-white p-8 shadow">
          No pending company applications found.
        </div>
      ) : (
        <div className="space-y-4">
          {companies.map((company) => (
            <article
              key={company.id}
              className="rounded-xl bg-white p-6 shadow"
            >
              <h3 className="text-xl font-bold text-gray-900">
                {company.legal_name}
              </h3>
              <p className="mt-2 text-gray-600">
                CAC: {company.registration_number || "Not provided"}
              </p>
              <p className="text-gray-600">
                Email: {company.contact_email}
              </p>
              <p className="text-gray-600">
                Phone: {company.contact_phone || "Not provided"}
              </p>
              <p className="text-gray-600">
                Address: {company.office_address || "Not provided"}
              </p>
              <p className="mt-3 text-sm text-amber-700">
                Status: Pending Review
              </p>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
