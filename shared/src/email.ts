export const emailTemplateIds = [
  "application_received",
  "interview_invite",
  "rejection",
  "hired"
] as const;

export type EmailTemplateId = (typeof emailTemplateIds)[number];

export type EmailTemplateVariables = {
  applicant_name?: string;
  role?: string;
  restaurant_name?: string;
  interview_time?: string;
  contact_email?: string;
  contact_phone?: string;
  custom_message?: string;
};

export type EmailTemplateDefinition = {
  id: EmailTemplateId;
  label: string;
  subject: string;
  bodyText: string;
  supportedVariables: Array<keyof EmailTemplateVariables>;
};

export const defaultEmailTemplates: Record<EmailTemplateId, EmailTemplateDefinition> = {
  application_received: {
    id: "application_received",
    label: "Application Received",
    subject: "Thanks for applying to {{restaurant_name}}",
    bodyText:
      "Hi {{applicant_name}},\n\nThanks for applying for the {{role}} position. We received your application and will review it shortly.\nWe appreciate your interest in joining {{restaurant_name}}.\n\n{{custom_message}}",
    supportedVariables: ["applicant_name", "role", "restaurant_name", "custom_message"]
  },
  interview_invite: {
    id: "interview_invite",
    label: "Interview Invite",
    subject: "Interview Invitation for {{role}} at {{restaurant_name}}",
    bodyText:
      "Hi {{applicant_name}},\n\nThank you for applying for the {{role}} position. We would like to invite you to interview with our team.\nProposed interview time: {{interview_time}}\nPlease reply to confirm if this works for you.\n\n{{custom_message}}",
    supportedVariables: ["applicant_name", "role", "restaurant_name", "interview_time", "custom_message"]
  },
  rejection: {
    id: "rejection",
    label: "Rejection",
    subject: "Update on your application for {{role}}",
    bodyText:
      "Hi {{applicant_name}},\n\nThank you for taking the time to apply for the {{role}} position.\nWe appreciate your interest, but we have decided to move forward with other candidates at this time.\n\n{{custom_message}}",
    supportedVariables: ["applicant_name", "role", "custom_message"]
  },
  hired: {
    id: "hired",
    label: "Hired",
    subject: "Welcome to the team at {{restaurant_name}}",
    bodyText:
      "Hi {{applicant_name}},\n\nWe’re excited to let you know that we’d like to move forward with you for the {{role}} position.\nWe’ll be in touch shortly with next steps.\n\n{{custom_message}}",
    supportedVariables: ["applicant_name", "role", "restaurant_name", "custom_message"]
  }
};

export function renderTemplateString(template: string, variables: EmailTemplateVariables) {
  const rendered = template.replace(/\{\{\s*([a-z_]+)\s*\}\}/gi, (_match, key: keyof EmailTemplateVariables) => {
    const value = variables[key];
    return value === undefined || value === null ? "" : String(value);
  });

  return rendered.replace(/\n{3,}/g, "\n\n").trim();
}

export function renderEmailTemplate(templateId: EmailTemplateId, variables: EmailTemplateVariables) {
  const template = defaultEmailTemplates[templateId];

  return {
    subject: renderTemplateString(template.subject, variables),
    bodyText: renderTemplateString(template.bodyText, variables)
  };
}

