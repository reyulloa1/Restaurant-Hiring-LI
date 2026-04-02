import { applicantStatusLabels, getScoreBand, type Applicant, type ApplicantStatus } from "@restaurant-hiring-li/shared";

export type DashboardStatusOption = {
  value: ApplicantStatus | "all";
  label: string;
};

export const dashboardStatusOptions: DashboardStatusOption[] = [
  { value: "all", label: "All statuses" },
  { value: "new", label: "Applied" },
  { value: "interview", label: "Interview Scheduled" },
  { value: "hired", label: "Hired" },
  { value: "rejected", label: "Rejected" }
];

export function getApplicantStatusLabel(status: ApplicantStatus) {
  return applicantStatusLabels[status];
}

export function formatAppliedDate(value: string) {
  return new Date(value).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric"
  });
}

export function matchesSearch(applicant: Applicant, search: string) {
  const needle = search.trim().toLowerCase();

  if (!needle) {
    return true;
  }

  return applicant.name.toLowerCase().includes(needle) || applicant.email.toLowerCase().includes(needle);
}

export function sortApplicants(applicants: Applicant[], sort: "newest" | "highest_score" | "lowest_score" | "oldest") {
  return [...applicants].sort((left, right) => {
    if (sort === "highest_score") {
      return right.score - left.score;
    }

    if (sort === "lowest_score") {
      return left.score - right.score;
    }

    const leftTime = new Date(left.created_at).getTime();
    const rightTime = new Date(right.created_at).getTime();
    return sort === "oldest" ? leftTime - rightTime : rightTime - leftTime;
  });
}

export { getScoreBand };
