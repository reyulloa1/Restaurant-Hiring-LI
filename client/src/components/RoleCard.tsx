import type { RoleConfig } from "@restaurant-hiring-li/shared";
import { Link } from "react-router-dom";

export function RoleCard({ role }: { role: RoleConfig }) {
  return (
    <article className="flex h-full flex-col rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-center justify-between gap-3">
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
          {role.department}
        </span>
        <span className="text-sm font-semibold text-blue-700">{role.wageRange}</span>
      </div>
      <h3 className="mt-5 text-xl font-semibold text-slate-900">{role.title}</h3>
      <p className="mt-3 flex-1 text-sm leading-6 text-slate-600">{role.summary}</p>
      <div className="mt-6 flex gap-3">
        <Link
          to={`/roles/${role.id}`}
          className="flex-1 rounded-2xl border border-slate-200 px-4 py-3 text-center text-sm font-medium text-slate-700"
        >
          View Details
        </Link>
        <Link
          to={`/apply/${role.id}`}
          className="flex-1 rounded-2xl bg-blue-600 px-4 py-3 text-center text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
        >
          Apply
        </Link>
      </div>
    </article>
  );
}

