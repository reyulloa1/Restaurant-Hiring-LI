import { apiBaseUrl } from "../config/app";
import type { Applicant, ApplicantEmailInput, ApplicantStatus } from "@restaurant-hiring-li/shared";
import type { ApplicationFormValues } from "../types/application";

type ApiEnvelope<T> = {
  success: boolean;
  data: T;
  error?: {
    message?: string;
  };
};

type AdminLoginResponse = {
  user: {
    id: string;
    email?: string | null;
  } | null;
  session: {
    access_token: string;
    refresh_token?: string;
    expires_at?: number;
  } | null;
};

export type DashboardApiFilters = {
  role?: string;
  status?: ApplicantStatus;
  experience?: string;
  availability?: string;
};

async function parseResponse<T>(response: Response) {
  const payload = (await response.json().catch(() => null)) as ApiEnvelope<T> | null;

  if (!response.ok || !payload?.success) {
    throw new Error(payload?.error?.message ?? "Request failed.");
  }

  return payload.data;
}

export async function submitApplication(values: ApplicationFormValues) {
  const formData = new FormData();

  formData.append("name", values.name);
  formData.append("phone", values.phone);
  formData.append("email", values.email);
  formData.append("role", values.role);
  formData.append("experience_years", values.experience_years || "0");
  formData.append(
    "work_history",
    values.most_recent_employer
      ? `Most recent employer: ${values.most_recent_employer}\n\n${values.work_history}`.trim()
      : values.work_history
  );
  formData.append("can_work_40_60", String(values.can_work_40_60 === "yes"));
  formData.append("start_date", values.start_date);
  formData.append("nights_weekends", String(values.nights_weekends === "yes"));
  formData.append("interview_time_1", values.interview_time_1);
  formData.append("interview_time_2", values.interview_time_2);
  formData.append("interview_time_3", values.interview_time_3);
  formData.append("screening_answers", JSON.stringify(values.screening_answers));
  formData.append("culture_answers", JSON.stringify(values.culture_answers));

  if (values.resume) {
    formData.append("resume", values.resume);
  }

  const response = await fetch(`${apiBaseUrl}/api/applicants`, {
    method: "POST",
    body: formData
  });

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(payload?.error?.message ?? "Unable to submit application.");
  }

  return payload;
}

export async function loginAdmin(email: string, password: string) {
  const response = await fetch(`${apiBaseUrl}/api/admin/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ email, password })
  });

  return parseResponse<AdminLoginResponse>(response);
}

export async function fetchApplicants(token: string, filters: DashboardApiFilters = {}) {
  const params = new URLSearchParams();

  if (filters.role) params.set("role", filters.role);
  if (filters.status) params.set("status", filters.status);
  if (filters.experience) params.set("experience", filters.experience);
  if (filters.availability) params.set("availability", filters.availability);

  const query = params.toString();
  const response = await fetch(`${apiBaseUrl}/api/applicants${query ? `?${query}` : ""}`, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  return parseResponse<Applicant[]>(response);
}

export async function fetchApplicantById(token: string, id: string) {
  const response = await fetch(`${apiBaseUrl}/api/applicants/${id}`, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  return parseResponse<Applicant>(response);
}

export async function updateApplicantStatus(token: string, id: string, payload: { status?: ApplicantStatus; score?: number }) {
  const response = await fetch(`${apiBaseUrl}/api/applicants/${id}`, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });

  return parseResponse<Applicant>(response);
}

export async function recomputeApplicantScore(token: string, id: string) {
  const response = await fetch(`${apiBaseUrl}/api/applicants/${id}`, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ recompute_score: true })
  });

  return parseResponse<Applicant>(response);
}

export async function sendApplicantEmailRequest(
  token: string,
  id: string,
  payload: ApplicantEmailInput
) {
  const response = await fetch(`${apiBaseUrl}/api/applicants/${id}/send-email`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });

  return parseResponse<{
    email: {
      success: boolean;
      provider: string;
      messageId?: string | null;
      subject: string;
      bodyText: string;
    };
    applicant: Applicant;
  }>(response);
}
