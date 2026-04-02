import {
  adminStatusOptions,
  cultureFitQuestions,
  defaultEmailTemplates,
  renderEmailTemplate,
  getRoleConfig,
  getRoleTitle,
  type Applicant,
  type ApplicantStatus,
  type EmailTemplateId
} from "@restaurant-hiring-li/shared";
import { Link } from "react-router-dom";
import { restaurantName } from "../../config/app";
import { formatAppliedDate } from "../../lib/admin";
import { ScoreBadge } from "./ScoreBadge";
import { StatusBadge } from "./StatusBadge";
import type { ApplicantEmailFormState } from "../../types/email";

type ApplicantDetailPageProps = {
  applicant: Applicant;
  isSaving: boolean;
  saveError: string;
  onStatusChange: (status: ApplicantStatus) => void;
  onSave: () => void;
  onRecomputeScore: () => void;
  emailForm: ApplicantEmailFormState;
  emailSending: boolean;
  emailError: string;
  emailSuccess: string;
  onEmailFormChange: (next: ApplicantEmailFormState) => void;
  onSendEmail: () => void;
};

function renderAnswerValue(value: unknown) {
  if (Array.isArray(value)) {
    return value.join(", ");
  }

  if (typeof value === "boolean") {
    return value ? "Yes" : "No";
  }

  if (value === null || value === undefined || value === "") {
    return "No response";
  }

  return String(value);
}

export function ApplicantDetailPage({
  applicant,
  isSaving,
  saveError,
  onStatusChange,
  onSave,
  onRecomputeScore,
  emailForm,
  emailSending,
  emailError,
  emailSuccess,
  onEmailFormChange,
  onSendEmail
}: ApplicantDetailPageProps) {
  const screeningEntries = Object.entries(applicant.screening_answers ?? {});
  const cultureEntries = Object.entries(applicant.culture_answers ?? {});
  const roleConfig = getRoleConfig(applicant.role);
  const screeningQuestionLabels = new Map(roleConfig?.screeningQuestions.map((question) => [question.id, question.label]) ?? []);
  const cultureQuestionLabels = new Map(cultureFitQuestions.map((question) => [question.id, question.label]));
  const emailPreview = renderEmailTemplate(emailForm.templateId, {
    applicant_name: applicant.name,
    role: getRoleTitle(applicant.role),
    restaurant_name: restaurantName,
    interview_time: emailForm.interview_time,
    custom_message: emailForm.custom_message
  });

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <Link to="/admin" className="text-sm font-medium text-blue-700">
            Back to dashboard
          </Link>
          <h1 className="mt-3 text-3xl font-semibold text-slate-900">{applicant.name}</h1>
          <p className="mt-2 text-sm text-slate-500">
            Applied {formatAppliedDate(applicant.created_at)} for {getRoleTitle(applicant.role)}
          </p>
        </div>
        <StatusBadge status={applicant.status} />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <section className="space-y-6">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900">Applicant Snapshot</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <InfoItem label="Email" value={applicant.email} />
              <InfoItem label="Phone" value={applicant.phone} />
              <InfoItem label="Experience" value={`${applicant.experience_years} years`} />
              <InfoItem label="Start Date" value={applicant.start_date} />
              <InfoItem label="40-60 hrs/week" value={applicant.can_work_40_60 ? "Yes" : "No"} />
              <InfoItem label="Nights / weekends" value={applicant.nights_weekends ? "Yes" : "No"} />
            </div>
            <div className="mt-5">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">Work History</p>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-slate-700">
                {applicant.work_history || "No work history provided."}
              </p>
            </div>
            <div className="mt-5">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">Interview Windows</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {[applicant.interview_time_1, applicant.interview_time_2, applicant.interview_time_3].map((window) => (
                  <span key={window} className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-700">
                    {window}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <AnswerSection title="Screening Answers" entries={screeningEntries} labels={screeningQuestionLabels} />
          <AnswerSection title="Culture Fit Answers" entries={cultureEntries} labels={cultureQuestionLabels} />
        </section>

        <aside className="space-y-6">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900">Decision Panel</h2>
            <div className="mt-5">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">Score</p>
              <div className="mt-3">
                <ScoreBadge score={applicant.score} />
              </div>
            </div>
            <div className="mt-5">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">Status</p>
              <select
                value={applicant.status}
                onChange={(event) => onStatusChange(event.target.value as ApplicantStatus)}
                className="mt-3 block w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm text-slate-900 outline-none focus:border-blue-500"
              >
                {adminStatusOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            {saveError ? <p className="mt-4 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">{saveError}</p> : null}
            <button
              type="button"
              onClick={onSave}
              disabled={isSaving}
              className="mt-5 w-full rounded-2xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white disabled:opacity-70"
            >
              {isSaving ? "Saving..." : "Save Status"}
            </button>
            <button
              type="button"
              onClick={onRecomputeScore}
              className="mt-3 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-700"
            >
              Recompute Score
            </button>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900">Send Email</h2>
            <div className="mt-5 space-y-4">
              <label className="block">
                <span className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">Template</span>
                <select
                  value={emailForm.templateId}
                  onChange={(event) =>
                    onEmailFormChange({
                      ...emailForm,
                      templateId: event.target.value as EmailTemplateId
                    })
                  }
                  className="mt-2 block w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm text-slate-900 outline-none focus:border-blue-500"
                >
                  {Object.values(defaultEmailTemplates).map((template) => (
                    <option key={template.id} value={template.id}>
                      {template.label}
                    </option>
                  ))}
                </select>
              </label>

              {emailForm.templateId === "interview_invite" ? (
                <label className="block">
                  <span className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">Interview Time</span>
                  <input
                    value={emailForm.interview_time}
                    onChange={(event) =>
                      onEmailFormChange({
                        ...emailForm,
                        interview_time: event.target.value
                      })
                    }
                    placeholder="Wednesday at 2:00 PM"
                    className="mt-2 block w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm text-slate-900 outline-none focus:border-blue-500"
                  />
                </label>
              ) : null}

              <label className="block">
                <span className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">Custom Message</span>
                <textarea
                  rows={4}
                  value={emailForm.custom_message}
                  onChange={(event) =>
                    onEmailFormChange({
                      ...emailForm,
                      custom_message: event.target.value
                    })
                  }
                  placeholder="Optional note to include below the default template."
                  className="mt-2 block w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm text-slate-900 outline-none focus:border-blue-500"
                />
              </label>

              <div className="rounded-2xl bg-slate-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">Preview Subject</p>
                <p className="mt-2 text-sm font-medium text-slate-900">{emailPreview.subject}</p>
                <p className="mt-4 text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">Preview Body</p>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-slate-700">{emailPreview.bodyText}</p>
              </div>

              {emailError ? <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">{emailError}</p> : null}
              {emailSuccess ? <p className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{emailSuccess}</p> : null}

              <button
                type="button"
                onClick={onSendEmail}
                disabled={emailSending}
                className="w-full rounded-2xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white disabled:opacity-70"
              >
                {emailSending ? "Sending..." : "Send Email"}
              </button>
            </div>
            {applicant.last_email_sent_type ? (
              <p className="mt-4 text-xs text-slate-500">
                Last sent: {applicant.last_email_sent_type} {applicant.last_email_sent_at ? `on ${formatAppliedDate(applicant.last_email_sent_at)}` : ""}
              </p>
            ) : null}
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900">Resume</h2>
            {applicant.resume_url ? (
              <a href={applicant.resume_url} target="_blank" rel="noreferrer" className="mt-4 inline-block text-sm font-medium text-blue-700">
                View or download resume
              </a>
            ) : (
              <p className="mt-4 text-sm text-slate-500">No resume uploaded.</p>
            )}
          </div>
        </aside>
      </div>
    </main>
  );

  function InfoItem({ label, value }: { label: string; value: string }) {
    return (
      <div className="rounded-2xl bg-slate-50 p-4">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">{label}</p>
        <p className="mt-2 text-sm text-slate-700">{value}</p>
      </div>
    );
  }

  function AnswerSection({
    title,
    entries,
    labels
  }: {
    title: string;
    entries: Array<[string, unknown]>;
    labels: Map<string, string>;
  }) {
    return (
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
        <div className="mt-5 space-y-4">
          {entries.length === 0 ? <p className="text-sm text-slate-500">No answers submitted.</p> : null}
          {entries.map(([key, value]) => (
            <div key={key} className="rounded-2xl bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
                {labels.get(key) ?? key.replaceAll("_", " ")}
              </p>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-slate-700">{renderAnswerValue(value)}</p>
            </div>
          ))}
        </div>
      </section>
    );
  }
}
