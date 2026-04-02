import { z } from "zod";
import { emailTemplateIds } from "./email";

export const applicantStatusValues = [
  "new",
  "in_review",
  "interview",
  "offer",
  "hired",
  "rejected"
] as const;

export type ApplicantStatus = (typeof applicantStatusValues)[number];

export const applicantStatusLabels: Record<ApplicantStatus, string> = {
  new: "Applied",
  in_review: "Applied",
  interview: "Interview Scheduled",
  offer: "Interview Scheduled",
  hired: "Hired",
  rejected: "Rejected"
};

export const adminStatusOptions = [
  { value: "new", label: "Applied" },
  { value: "interview", label: "Interview Scheduled" },
  { value: "hired", label: "Hired" },
  { value: "rejected", label: "Rejected" }
] as const;

const jsonValueSchema: z.ZodType<unknown> = z.lazy(() =>
  z.union([z.string(), z.number(), z.boolean(), z.null(), z.array(jsonValueSchema), z.record(z.string(), jsonValueSchema)])
);

const jsonRecordSchema = z.record(z.string(), jsonValueSchema);

export const applicantInsertSchema = z.object({
  name: z.string().trim().min(1),
  email: z.string().trim().email(),
  phone: z.string().trim().min(7),
  role: z.string().trim().min(1),
  experience_years: z.coerce.number().min(0).max(60),
  work_history: z.string().trim().default(""),
  can_work_40_60: z.coerce.boolean(),
  start_date: z.string().trim().min(1),
  nights_weekends: z.coerce.boolean(),
  interview_time_1: z.string().trim().min(1),
  interview_time_2: z.string().trim().min(1),
  interview_time_3: z.string().trim().min(1),
  screening_answers: jsonRecordSchema.default({}),
  culture_answers: jsonRecordSchema.default({})
});

export const applicantUpdateSchema = z.object({
  status: z.enum(applicantStatusValues).optional(),
  score: z.number().min(0).max(30).optional(),
  recompute_score: z.boolean().optional()
}).refine((value) => value.status !== undefined || value.score !== undefined || value.recompute_score === true, {
  message: "At least one updatable field is required."
});

export const applicantEmailSchema = z.object({
  templateId: z.enum(emailTemplateIds),
  variables: z.object({
    interview_time: z.string().trim().optional(),
    custom_message: z.string().trim().optional(),
    contact_email: z.string().trim().optional(),
    contact_phone: z.string().trim().optional()
  }).default({})
}).refine((value) => value.templateId !== "interview_invite" || Boolean(value.variables.interview_time?.trim()), {
  message: "Interview time is required for interview invites.",
  path: ["variables", "interview_time"]
});

export const applicantFilterSchema = z.object({
  role: z.string().trim().min(1).optional(),
  status: z.enum(applicantStatusValues).optional(),
  experience: z.coerce.number().min(0).optional(),
  availability: z.enum(["true", "false"]).optional()
});

export type ApplicantInsertInput = z.infer<typeof applicantInsertSchema>;
export type ApplicantUpdateInput = z.infer<typeof applicantUpdateSchema>;
export type ApplicantFilters = z.infer<typeof applicantFilterSchema>;
export type ApplicantEmailInput = z.infer<typeof applicantEmailSchema>;

export type Applicant = ApplicantInsertInput & {
  id: string;
  resume_url: string | null;
  score: number;
  status: ApplicantStatus;
  created_at: string;
  last_email_sent_type?: string | null;
  last_email_sent_at?: string | null;
};
