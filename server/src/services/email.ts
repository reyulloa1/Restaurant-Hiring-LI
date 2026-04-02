import {
  getRoleTitle,
  renderEmailTemplate,
  type Applicant,
  type ApplicantEmailInput,
  type EmailTemplateId,
  type EmailTemplateVariables
} from "@restaurant-hiring-li/shared";
import { env } from "../config/env";

type EmailProviderPayload = {
  to: string;
  from: string;
  subject: string;
  text: string;
  html: string;
};

type EmailSendResult = {
  success: boolean;
  provider: string;
  messageId?: string | null;
  subject: string;
  bodyText: string;
};

type SendApplicantEmailParams = {
  templateId: EmailTemplateId;
  applicant: Applicant;
  variables?: ApplicantEmailInput["variables"];
};

export async function sendApplicantEmail({
  templateId,
  applicant,
  variables = {}
}: SendApplicantEmailParams): Promise<EmailSendResult> {
  const templateVariables: EmailTemplateVariables = {
    applicant_name: applicant.name,
    role: getRoleTitle(applicant.role),
    restaurant_name: env.RESTAURANT_NAME,
    contact_email: variables.contact_email || env.CONTACT_EMAIL || env.EMAIL_FROM_ADDRESS,
    contact_phone: variables.contact_phone || env.CONTACT_PHONE,
    interview_time: variables.interview_time,
    custom_message: variables.custom_message
  };

  const rendered = renderEmailTemplate(templateId, templateVariables);
  const payload: EmailProviderPayload = {
    to: applicant.email,
    from: env.EMAIL_FROM_ADDRESS ?? "no-reply@example.com",
    subject: rendered.subject,
    text: rendered.bodyText,
    html: renderHtmlBody(rendered.bodyText)
  };

  try {
    const response = await sendWithProvider(payload);
    return {
      success: true,
      provider: env.EMAIL_PROVIDER,
      messageId: response.messageId ?? null,
      subject: rendered.subject,
      bodyText: rendered.bodyText
    };
  } catch (error) {
    console.error("Email send failed", {
      templateId,
      applicantId: applicant.id,
      error
    });
    throw error;
  }
}

async function sendWithProvider(payload: EmailProviderPayload) {
  if (env.EMAIL_PROVIDER === "noop") {
    return { messageId: "noop-message" };
  }

  if (env.EMAIL_PROVIDER === "resend") {
    if (!env.RESEND_API_KEY || !env.EMAIL_FROM_ADDRESS) {
      throw new Error("Resend is configured but RESEND_API_KEY or EMAIL_FROM_ADDRESS is missing.");
    }

    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        from: payload.from,
        to: [payload.to],
        subject: payload.subject,
        text: payload.text,
        html: payload.html
      })
    });

    const data = (await response.json().catch(() => null)) as { id?: string; message?: string } | null;

    if (!response.ok) {
      throw new Error(data?.message ?? "Resend request failed.");
    }

    return { messageId: data?.id ?? null };
  }

  throw new Error(`Unsupported email provider: ${env.EMAIL_PROVIDER}`);
}

function renderHtmlBody(text: string) {
  const escaped = text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");

  return escaped.replaceAll("\n", "<br />");
}
