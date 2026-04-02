import { getRoleConfig } from "@restaurant-hiring-li/shared";
import { Link, Navigate, useParams } from "react-router-dom";

export function RoleDetailsPage() {
  const { roleId = "" } = useParams();
  const role = getRoleConfig(roleId);

  if (!role) {
    return <Navigate to="/" replace />;
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <section className="rounded-[2rem] bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-10">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-sm font-medium text-blue-700">{role.department}</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">{role.title}</h1>
            <div className="mt-4 flex flex-wrap gap-3 text-sm text-slate-600">
              <span>{role.location}</span>
              <span>•</span>
              <span>{role.employmentType}</span>
              <span>•</span>
              <span className="font-semibold text-slate-900">{role.wageRange}</span>
            </div>
          </div>
          <Link
            to={`/apply/${role.id}`}
            className="rounded-2xl bg-blue-600 px-5 py-3 text-center text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            Apply Now
          </Link>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-[1.3fr_0.9fr]">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Job Description</h2>
            <p className="mt-3 text-sm leading-7 text-slate-600">{role.jobDescription}</p>

            <h3 className="mt-8 text-lg font-semibold text-slate-900">Responsibilities</h3>
            <ul className="mt-3 space-y-3 text-sm leading-6 text-slate-600">
              {role.responsibilities.map((item) => (
                <li key={item} className="rounded-2xl bg-slate-50 px-4 py-3">
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-8">
            <div>
              <h3 className="text-lg font-semibold text-slate-900">Requirements</h3>
              <ul className="mt-3 space-y-3 text-sm leading-6 text-slate-600">
                {role.requirements.map((item) => (
                  <li key={item} className="rounded-2xl border border-slate-200 px-4 py-3">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-slate-900">Expectations</h3>
              <ul className="mt-3 space-y-3 text-sm leading-6 text-slate-600">
                {role.expectations.map((item) => (
                  <li key={item} className="rounded-2xl border border-slate-200 px-4 py-3">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

