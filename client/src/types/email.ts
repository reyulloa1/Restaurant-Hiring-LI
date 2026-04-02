import type { EmailTemplateId } from "@restaurant-hiring-li/shared";

export type ApplicantEmailFormState = {
  templateId: EmailTemplateId;
  interview_time: string;
  custom_message: string;
};

