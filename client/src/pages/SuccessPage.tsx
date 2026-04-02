import { Link } from "react-router-dom";

export function SuccessPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <section className="rounded-[2rem] bg-white p-8 text-center shadow-sm ring-1 ring-slate-200 sm:p-12">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-blue-50 text-2xl text-blue-700">
          ✓
        </div>
        <h1 className="mt-6 text-3xl font-semibold text-slate-900">Application submitted</h1>
        <p className="mt-4 text-base leading-7 text-slate-600">
          Thanks for applying. Our team will review your application and reach out if there is a match.
        </p>
        <Link
          to="/"
          className="mt-8 inline-flex rounded-2xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
        >
          View More Roles
        </Link>
      </section>
    </main>
  );
}

