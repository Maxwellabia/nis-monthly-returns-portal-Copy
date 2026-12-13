
"use client";

import { useState } from "react";

const navigation = [
  { name: "Dashboard", icon: "▦" },
  { name: "Business Profile", icon: "▣" },
  { name: "Expatriate Quota", icon: "▤" },
  { name: "Monthly Returns", icon: "▧" },
  { name: "Messages", icon: "✉" },
  { name: "Review Submissions", icon: "☷" },
  { name: "Statistics & Reports", icon: "▥" },
  { name: "Contact Support", icon: "?" },
];

const months = [
  "January", "February", "March", "April",
  "May", "June", "July", "August",
  "September", "October", "November", "December",
];

const schedules = [
  { code: "B1", title: "Returns on Expatriates", description: "Expatriate employee details and immigration status." },
  { code: "B2", title: "Quota Utilisation", description: "Approved quota positions and Nigerian understudies." },
  { code: "B3", title: "Summary of Quota Utilisation", description: "Summary of quota utilisation and Nigerian employment." },
  { code: "B4", title: "Expatriates by Nationality", description: "Expatriate statistics by nationality and sex." },
];

export default function DashboardPage() {
  const [activeMenu, setActiveMenu] = useState("Dashboard");
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#f4f7f5] text-slate-800">
      {menuOpen && (
        <button
          aria-label="Close navigation menu"
          onClick={() => setMenuOpen(false)}
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
        />
      )}

      <aside className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col bg-[#063b2b] text-white transition-transform duration-300 lg:translate-x-0 ${menuOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="border-b border-white/15 px-6 py-6">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-full border border-white/50 text-xl font-bold">NIS</div>
            <div>
              <h1 className="font-bold">NIGERIA IMMIGRATION</h1>
              <p className="text-xs tracking-wider text-emerald-100">MONTHLY RETURNS PORTAL</p>
            </div>
          </div>
        </div>

        <div className="px-5 py-6">
          <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-widest text-emerald-200">Main Menu</p>
          <nav className="space-y-1">
            {navigation.map((item) => (
              <button
                key={item.name}
                onClick={() => {
                  setActiveMenu(item.name);
                  setMenuOpen(false);
                }}
                className={`flex min-h-11 w-full items-center gap-3 rounded-lg px-4 py-3 text-left text-sm transition ${
                  activeMenu === item.name
                    ? "bg-white font-semibold text-[#063b2b]"
                    : "text-emerald-50 hover:bg-white/10"
                }`}
              >
                <span className="w-5 text-center text-lg">{item.icon}</span>
                {item.name}
              </button>
            ))}
          </nav>
        </div>

        <div className="mt-auto border-t border-white/15 p-5">
          <p className="text-sm font-semibold">Company Account</p>
          <p className="mt-1 text-xs text-emerald-200">Demonstration interface</p>
          <button className="mt-4 w-full rounded-lg border border-white/30 px-4 py-3 text-sm hover:bg-white/10">
            Sign Out (Demo)
          </button>
        </div>
      </aside>

      <div className="min-h-screen lg:pl-72">
        <header className="sticky top-0 z-20 flex h-20 items-center justify-between border-b border-slate-200 bg-white px-5 md:px-8">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setMenuOpen(true)}
              className="rounded-lg border border-slate-200 px-3 py-2 text-xl lg:hidden"
              aria-label="Open navigation"
            >
              ☰
            </button>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-emerald-800">Company Portal</p>
              <h2 className="text-lg font-bold md:text-xl">{activeMenu}</h2>
            </div>
          </div>
          <div className="text-right">
            <p className="text-sm font-semibold">Company User</p>
            <p className="text-xs text-slate-500">Account demonstration</p>
          </div>
        </header>

        <main className="mx-auto max-w-7xl space-y-8 p-5 md:p-8">
          <section className="flex flex-col justify-between gap-4 rounded-xl bg-white p-6 shadow-sm md:flex-row md:items-center">
            <div>
              <p className="text-sm font-medium text-emerald-800">COMPANY REPORTING DASHBOARD</p>
              <h2 className="mt-2 text-2xl font-bold md:text-3xl">Welcome to Monthly Returns</h2>
              <p className="mt-2 text-sm text-slate-500">Prepare, manage and submit your monthly expatriate returns.</p>
            </div>
            <button
              onClick={() => setActiveMenu("Monthly Returns")}
              className="rounded-lg bg-[#087348] px-5 py-3 text-sm font-semibold text-white hover:bg-[#063b2b]"
            >
              Prepare Monthly Return
            </button>
          </section>

          <section>
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold">Reporting Overview</h3>
                <p className="text-sm text-slate-500">Demonstration figures — not live company records.</p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {[
                { label: "Reporting Months", value: "12", note: "Annual reporting cycle" },
                { label: "Returns Submitted", value: "0", note: "Demo account" },
                { label: "Pending Review", value: "0", note: "Awaiting review" },
                { label: "Approved Returns", value: "0", note: "Approved submissions" },
              ].map((stat) => (
                <div key={stat.label} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                  <p className="text-sm text-slate-500">{stat.label}</p>
                  <p className="mt-3 text-3xl font-bold text-[#087348]">{stat.value}</p>
                  <p className="mt-2 text-xs text-slate-400">{stat.note}</p>
                </div>
              ))}
            </div>
          </section>

          <section>
            <div className="mb-4">
              <h3 className="text-lg font-bold">Annual Reporting Calendar</h3>
              <p className="text-sm text-slate-500">Select a month to prepare or review its return.</p>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">
              {months.map((month, index) => (
                <button
                  key={month}
                  onClick={() => setActiveMenu("Monthly Returns")}
                  className="rounded-xl border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:border-emerald-600 hover:shadow-md"
                >
                  <span className="text-xs font-bold text-emerald-700">MONTH {String(index + 1).padStart(2, "0")}</span>
                  <p className="mt-2 font-semibold">{month}</p>
                  <p className="mt-2 text-xs text-slate-400">Not started</p>
                </button>
              ))}
            </div>
          </section>

          <section>
            <div className="mb-4">
              <h3 className="text-lg font-bold">Monthly Returns Schedules</h3>
              <p className="text-sm text-slate-500">Four reporting forms make up the monthly return.</p>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              {schedules.map((schedule) => (
                <article key={schedule.code} className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                  <div className="flex items-center gap-4">
                    <div className="rounded-lg bg-emerald-50 px-4 py-3 text-xl font-bold text-emerald-800">{schedule.code}</div>
                    <h4 className="font-bold">{schedule.title}</h4>
                  </div>
                  <p className="mt-4 text-sm leading-6 text-slate-500">{schedule.description}</p>
                  <button
                    onClick={() => setActiveMenu("Monthly Returns")}
                    className="mt-5 text-sm font-semibold text-emerald-800 hover:underline"
                  >
                    Open reporting section →
                  </button>
                </article>
              ))}
            </div>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="font-bold">Company Account Services</h3>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {["Business Profile", "Expatriate Quota", "Messages", "Statistics & Reports"].map((service) => (
                <button
                  key={service}
                  onClick={() => setActiveMenu(service)}
                  className="rounded-lg border border-slate-200 p-4 text-left text-sm font-semibold hover:border-emerald-600 hover:bg-emerald-50"
                >
                  {service} →
                </button>
              ))}
            </div>
          </section>

          <footer className="border-t border-slate-200 py-5 text-center text-xs text-slate-500">
            Nigeria Immigration Service — Monthly Returns Portal
            <p className="mt-1">Development prototype. Official deployment requires NIS authorisation.</p>
          </footer>
        </main>
      </div>
    </div>
  );
}
