import { useAdminAuth } from "../../contexts/AdminAuthContext";

export function DashboardHeader() {
  const { email, logout } = useAdminAuth();

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <p className="text-sm font-medium text-blue-700">Private Admin</p>
          <h1 className="mt-1 text-2xl font-semibold text-slate-900">Applicant Dashboard</h1>
        </div>
        <div className="flex items-center gap-3">
          <div className="rounded-2xl border border-slate-200 px-4 py-2 text-sm text-slate-600">{email ?? "Admin"}</div>
          <button
            type="button"
            onClick={logout}
            className="rounded-2xl bg-slate-900 px-4 py-2 text-sm font-medium text-white"
          >
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}

