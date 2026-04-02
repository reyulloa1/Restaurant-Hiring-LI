import type { ApplicantStatus } from "@restaurant-hiring-li/shared";
import { getApplicantStatusLabel } from "../../lib/admin";
import { classNames } from "../../lib/utils";

const tones: Record<ApplicantStatus, string> = {
  new: "bg-slate-100 text-slate-700",
  in_review: "bg-slate-100 text-slate-700",
  interview: "bg-blue-50 text-blue-700",
  offer: "bg-indigo-50 text-indigo-700",
  hired: "bg-emerald-50 text-emerald-700",
  rejected: "bg-rose-50 text-rose-700"
};

export function StatusBadge({ status }: { status: ApplicantStatus }) {
  return (
    <span className={classNames("inline-flex rounded-full px-3 py-1 text-xs font-semibold", tones[status])}>
      {getApplicantStatusLabel(status)}
    </span>
  );
}

