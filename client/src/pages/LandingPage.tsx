import { roleConfigs } from "@restaurant-hiring-li/shared";
import { RoleCard } from "../components/RoleCard";

export function LandingPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <section className="rounded-[2rem] bg-white px-6 py-10 shadow-sm ring-1 ring-slate-200 sm:px-10">
        <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-blue-700">
          Now Hiring
        </span>
        <h1 className="mt-5 max-w-2xl text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl">
          Now Hiring – Join Our Team
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600">
          Full-time positions available (40–60 hrs/week). Apply in under 2 minutes.
        </p>
      </section>

      <section className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {roleConfigs.map((role) => (
          <RoleCard key={role.id} role={role} />
        ))}
      </section>
    </main>
  );
}

