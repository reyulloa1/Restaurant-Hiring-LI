import { roleConfigs } from "@restaurant-hiring-li/shared";
import type { DashboardFilters } from "../../types/admin";

type ApplicantFiltersProps = {
  filters: DashboardFilters;
  onChange: (filters: DashboardFilters) => void;
};

export function ApplicantFilters({ filters, onChange }: ApplicantFiltersProps) {
  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-6">
        <input
          value={filters.search}
          onChange={(event) => onChange({ ...filters, search: event.target.value })}
          placeholder="Search name or email"
          className="rounded-2xl border border-slate-200 px-4 py-3 text-sm text-slate-900 outline-none ring-0 transition focus:border-blue-500"
        />
        <select
          value={filters.role}
          onChange={(event) => onChange({ ...filters, role: event.target.value })}
          className="rounded-2xl border border-slate-200 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-500"
        >
          <option value="">All roles</option>
          {roleConfigs.map((role) => (
            <option key={role.id} value={role.id}>
              {role.title}
            </option>
          ))}
        </select>
        <select
          value={filters.experience}
          onChange={(event) => onChange({ ...filters, experience: event.target.value })}
          className="rounded-2xl border border-slate-200 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-500"
        >
          <option value="">All experience</option>
          <option value="0">Any experience</option>
          <option value="1">1+ years</option>
          <option value="3">3+ years</option>
          <option value="5">5+ years</option>
        </select>
        <select
          value={filters.availability}
          onChange={(event) => onChange({ ...filters, availability: event.target.value })}
          className="rounded-2xl border border-slate-200 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-500"
        >
          <option value="">All availability</option>
          <option value="true">40-60 hrs/week available</option>
          <option value="false">Availability mismatch</option>
        </select>
        <select
          value={filters.status}
          onChange={(event) => onChange({ ...filters, status: event.target.value as DashboardFilters["status"] })}
          className="rounded-2xl border border-slate-200 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-500"
        >
          <option value="all">All statuses</option>
          <option value="new">Applied</option>
          <option value="interview">Interview Scheduled</option>
          <option value="hired">Hired</option>
          <option value="rejected">Rejected</option>
        </select>
        <select
          value={filters.sort}
          onChange={(event) => onChange({ ...filters, sort: event.target.value as DashboardFilters["sort"] })}
          className="rounded-2xl border border-slate-200 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-500"
        >
          <option value="newest">Newest</option>
          <option value="highest_score">Highest Score</option>
          <option value="lowest_score">Lowest Score</option>
          <option value="oldest">Oldest</option>
        </select>
      </div>
    </section>
  );
}
