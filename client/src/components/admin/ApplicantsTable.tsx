import { getRoleTitle, type Applicant, type ApplicantStatus } from "@restaurant-hiring-li/shared";
import { useNavigate } from "react-router-dom";
import { formatAppliedDate } from "../../lib/admin";
import { StatusBadge } from "./StatusBadge";
import { ScoreBadge } from "./ScoreBadge";

type ApplicantsTableProps = {
  applicants: Applicant[];
  pendingId?: string | null;
  onStatusChange: (id: string, status: ApplicantStatus) => void;
};

export function ApplicantsTable({ applicants, pendingId, onStatusChange }: ApplicantsTableProps) {
  const navigate = useNavigate();

  return (
    <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr className="text-left text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
              <th className="px-4 py-4">Name</th>
              <th className="px-4 py-4">Role</th>
              <th className="px-4 py-4">Experience</th>
              <th className="px-4 py-4">Availability</th>
              <th className="px-4 py-4">Resume</th>
              <th className="px-4 py-4">Score</th>
              <th className="px-4 py-4">Status</th>
              <th className="px-4 py-4">Applied Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {applicants.map((applicant) => (
              <tr
                key={applicant.id}
                onClick={() => navigate(`/admin/applicants/${applicant.id}`)}
                className="cursor-pointer align-top text-sm text-slate-700 hover:bg-slate-50"
              >
                <td className="px-4 py-4">
                  <p className="font-semibold text-slate-900">{applicant.name}</p>
                  <p className="mt-1 text-xs text-slate-500">{applicant.email}</p>
                </td>
                <td className="px-4 py-4">{getRoleTitle(applicant.role)}</td>
                <td className="px-4 py-4">{applicant.experience_years} yrs</td>
                <td className="px-4 py-4">
                  {applicant.can_work_40_60 ? "40-60 hrs/week" : "Availability mismatch"}
                </td>
                <td className="px-4 py-4">
                  {applicant.resume_url ? (
                    <a
                      href={applicant.resume_url}
                      target="_blank"
                      rel="noreferrer"
                      onClick={(event) => event.stopPropagation()}
                      className="text-blue-700 underline-offset-2 hover:underline"
                    >
                      View Resume
                    </a>
                  ) : (
                    <span className="text-slate-400">No file</span>
                  )}
                </td>
                <td className="px-4 py-4">
                  <ScoreBadge score={applicant.score} />
                </td>
                <td className="px-4 py-4">
                  <div className="space-y-3">
                    <StatusBadge status={applicant.status} />
                    <select
                      value={applicant.status}
                      disabled={pendingId === applicant.id}
                      onClick={(event) => event.stopPropagation()}
                      onChange={(event) => onStatusChange(applicant.id, event.target.value as ApplicantStatus)}
                      className="block rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-700 outline-none focus:border-blue-500"
                    >
                      <option value="new">Applied</option>
                      <option value="interview">Interview Scheduled</option>
                      <option value="hired">Hired</option>
                      <option value="rejected">Rejected</option>
                    </select>
                  </div>
                </td>
                <td className="px-4 py-4 text-slate-500">{formatAppliedDate(applicant.created_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
