import type { Applicant, ApplicantStatus } from "@restaurant-hiring-li/shared";
import { useEffect, useMemo, useState } from "react";
import { ApplicantFilters } from "../../components/admin/ApplicantFilters";
import { ApplicantsTable } from "../../components/admin/ApplicantsTable";
import { DashboardHeader } from "../../components/admin/DashboardHeader";
import { EmptyState } from "../../components/admin/EmptyState";
import { LoadingState } from "../../components/admin/LoadingState";
import { SummaryCard } from "../../components/admin/SummaryCard";
import { useAdminAuth } from "../../contexts/AdminAuthContext";
import { fetchApplicants, updateApplicantStatus } from "../../lib/api";
import { matchesSearch, sortApplicants } from "../../lib/admin";
import type { DashboardFilters } from "../../types/admin";

  const initialFilters: DashboardFilters = {
  search: "",
  role: "",
  experience: "",
  availability: "",
  status: "all",
  sort: "highest_score"
};

export function AdminDashboardPage() {
  const { token, logout } = useAdminAuth();
  const [filters, setFilters] = useState<DashboardFilters>(initialFilters);
  const [applicants, setApplicants] = useState<Applicant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [pendingId, setPendingId] = useState<string | null>(null);

  useEffect(() => {
    if (!token) {
      return;
    }

    let cancelled = false;

    async function loadApplicants() {
      setLoading(true);
      setError("");

      try {
        const data = await fetchApplicants(token, {
          role: filters.role || undefined,
          status: filters.status === "all" ? undefined : filters.status,
          experience: filters.experience || undefined,
          availability: filters.availability || undefined
        });

        if (!cancelled) {
          setApplicants(data);
        }
      } catch (loadError) {
        if (!cancelled) {
          const message = loadError instanceof Error ? loadError.message : "Unable to load applicants.";
          setError(message);
          if (message.toLowerCase().includes("session") || message.toLowerCase().includes("token")) {
            logout();
          }
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadApplicants();

    return () => {
      cancelled = true;
    };
  }, [filters.availability, filters.experience, filters.role, filters.status, logout, token]);

  const filteredApplicants = useMemo(() => {
    const searched = applicants.filter((applicant) => matchesSearch(applicant, filters.search));
    return sortApplicants(searched, filters.sort);
  }, [applicants, filters.search, filters.sort]);

  const summary = useMemo(
    () => ({
      total: applicants.length,
      interview: applicants.filter((applicant) => applicant.status === "interview" || applicant.status === "offer").length,
      hired: applicants.filter((applicant) => applicant.status === "hired").length,
      rejected: applicants.filter((applicant) => applicant.status === "rejected").length
    }),
    [applicants]
  );

  async function handleStatusChange(id: string, status: ApplicantStatus) {
    if (!token) {
      return;
    }

    const previous = applicants;
    setPendingId(id);
    setApplicants((current) => current.map((applicant) => (applicant.id === id ? { ...applicant, status } : applicant)));

    try {
      const updated = await updateApplicantStatus(token, id, { status });
      setApplicants((current) => current.map((applicant) => (applicant.id === id ? updated : applicant)));
    } catch (updateError) {
      setApplicants(previous);
      setError(updateError instanceof Error ? updateError.message : "Unable to update applicant.");
    } finally {
      setPendingId(null);
    }
  }

  return (
    <div>
      <DashboardHeader />
      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <SummaryCard label="Total Applicants" value={summary.total} />
          <SummaryCard label="Interview Scheduled" value={summary.interview} />
          <SummaryCard label="Hired" value={summary.hired} />
          <SummaryCard label="Rejected" value={summary.rejected} />
        </section>

        <ApplicantFilters filters={filters} onChange={setFilters} />

        {error ? <div className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div> : null}

        {loading ? <LoadingState title="Loading applicants" message="Pulling the latest submissions..." /> : null}

        {!loading && applicants.length === 0 ? (
          <EmptyState title="No applicants yet" message="Applications will appear here once candidates start applying." />
        ) : null}

        {!loading && applicants.length > 0 && filteredApplicants.length === 0 ? (
          <EmptyState title="No results match these filters" message="Adjust search or filters to widen the applicant list." />
        ) : null}

        {!loading && filteredApplicants.length > 0 ? (
          <ApplicantsTable applicants={filteredApplicants} pendingId={pendingId} onStatusChange={handleStatusChange} />
        ) : null}
      </main>
    </div>
  );
}
