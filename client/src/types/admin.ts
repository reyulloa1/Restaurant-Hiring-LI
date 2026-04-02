import type { ApplicantStatus } from "@restaurant-hiring-li/shared";

export type DashboardFilters = {
  search: string;
  role: string;
  experience: string;
  availability: string;
  status: ApplicantStatus | "all";
  sort: "newest" | "highest_score" | "lowest_score" | "oldest";
};
