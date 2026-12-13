
import Link from "next/link";

const services = [
  {
    code: "B1",
    title: "Returns on Expatriates",
    description: "Submit details of expatriate employees and their immigration status.",
  },
  {
    code: "B2",
    title: "Quota Utilisation",
    description: "Report approved expatriate quota positions and Nigerian understudies.",
  },
  {
    code: "B3",
    title: "Summary of Quota Utilisation",
    description: "Provide a summary of expatriate quota utilisation and Nigerian employment.",
  },
  {
    code: "B4",
    title: "Expatriates by Nationality",
    description: "Provide expatriate statistics by nationality and sex.",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <div className="bg-[#063b2b] text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3 text-sm">
          <span>NIGERIA IMMIGRATION SERVICE</span>
          <span>Monthly Returns Portal</span>
        </div>
      </div>

      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-6 py-6 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-emerald-800">
              NIS Digital Services
            </p>
            <h1 className="mt-1 text-2xl font-bold md:text-3xl">
              Monthly Expatriate Returns
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Company reporting and statistical returns platform
            </p>
          </div>

          <div className="flex gap-3">
            <Link
              href="/login"
              className="rounded-lg border border-emerald-800 px-5 py-3 text-sm font-semibold text-emerald-900 hover:bg-emerald-50"
            >
              Sign In
            </Link>
            <Link
              href="/register"
              className="rounded-lg bg-emerald-800 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-900"
            >
              Register Company
            </Link>
          </div>
        </div>
      </header>

      <section className="bg-[#edf5f0]">
        <div className="mx-auto grid max-w-7xl gap-10 px-6 py-16 md:grid-cols-2 md:items-center md:py-24">
          <div>
            <p className="mb-4 inline-block rounded-full bg-white px-4 py-2 text-xs font-bold uppercase tracking-wider text-emerald-800">
              Company Reporting Platform
            </p>
            <h2 className="text-4xl font-bold leading-tight md:text-5xl">
              Simplifying Monthly Expatriate Returns and Statistics
            </h2>
            <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">
              A central digital platform for companies to prepare, manage and
              submit their monthly expatriate and statistical returns using
              the prescribed NIS reporting forms.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href="/register"
                className="rounded-lg bg-emerald-800 px-6 py-4 font-semibold text-white hover:bg-emerald-900"
              >
                Get Started
              </Link>
              <Link
                href="/login"
                className="rounded-lg border border-slate-300 bg-white px-6 py-4 font-semibold hover:bg-slate-100"
              >
                Access Company Account
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border border-emerald-100 bg-white p-8 shadow-sm">
            <p className="text-sm font-semibold text-emerald-800">
              MONTHLY REPORTING
            </p>
            <h3 className="mt-3 text-2xl font-bold">
              Four reporting schedules
            </h3>
            <p className="mt-3 text-slate-600">
              Companies can prepare their monthly returns through four
              structured reporting schedules.
            </p>
            <div className="mt-6 grid grid-cols-2 gap-4">
              {services.map((service) => (
                <div key={service.code} className="rounded-xl bg-slate-50 p-5">
                  <span className="text-3xl font-bold text-emerald-800">
                    {service.code}
                  </span>
                  <p className="mt-2 text-sm font-semibold">{service.title}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-16">
        <div className="mb-8">
          <p className="text-sm font-bold uppercase tracking-wider text-emerald-800">
            Reporting schedules
          </p>
          <h2 className="mt-2 text-3xl font-bold">
            Monthly Returns Forms
          </h2>
          <p className="mt-3 text-slate-600">
            The four schedules that make up the monthly company return.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {services.map((service) => (
            <article
              key={service.code}
              className="rounded-xl border border-slate-200 bg-white p-7 shadow-sm"
            >
              <div className="flex items-center gap-4">
                <div className="rounded-lg bg-emerald-50 px-4 py-3 text-xl font-bold text-emerald-800">
                  {service.code}
                </div>
                <h3 className="text-lg font-bold">{service.title}</h3>
              </div>
              <p className="mt-4 leading-7 text-slate-600">
                {service.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      <footer className="bg-[#063b2b] px-6 py-8 text-center text-sm text-white">
        <p>Nigeria Immigration Service — Monthly Returns Portal</p>
        <p className="mt-2 text-emerald-100">
          Development prototype. Official deployment requires NIS authorisation.
        </p>
      </footer>
    </main>
  );
}
