import { DashboardHeader } from "../../components/admin/DashboardHeader";

export function AdminSettingsPage() {
  return (
    <div>
      <DashboardHeader />
      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
          <h1 className="text-2xl font-semibold text-slate-900">Settings</h1>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            Placeholder for future admin settings, hiring configuration, and email template controls.
          </p>
        </section>
      </main>
    </div>
  );
}
