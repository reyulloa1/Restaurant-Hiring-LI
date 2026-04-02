import type { Applicant, ApplicantStatus } from "@restaurant-hiring-li/shared";
import { useEffect, useState } from "react";
import { Navigate, useParams } from "react-router-dom";
import { ApplicantDetailPage } from "../../components/admin/ApplicantDetailPage";
import { DashboardHeader } from "../../components/admin/DashboardHeader";
import { LoadingState } from "../../components/admin/LoadingState";
import { useAdminAuth } from "../../contexts/AdminAuthContext";
import { fetchApplicantById, recomputeApplicantScore, sendApplicantEmailRequest, updateApplicantStatus } from "../../lib/api";
import type { ApplicantEmailFormState } from "../../types/email";

export function AdminApplicantDetailPage() {
  const { id = "" } = useParams();
  const { token, logout } = useAdminAuth();
  const [applicant, setApplicant] = useState<Applicant | null>(null);
  const [draftStatus, setDraftStatus] = useState<ApplicantStatus>("new");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [emailSending, setEmailSending] = useState(false);
  const [emailError, setEmailError] = useState("");
  const [emailSuccess, setEmailSuccess] = useState("");
  const [emailForm, setEmailForm] = useState<ApplicantEmailFormState>({
    templateId: "application_received",
    interview_time: "",
    custom_message: ""
  });

  useEffect(() => {
    if (!token) {
      return;
    }

    let cancelled = false;

    async function loadApplicant() {
      setLoading(true);
      setError("");

      try {
        const data = await fetchApplicantById(token, id);
        if (!cancelled) {
          setApplicant(data);
          setDraftStatus(data.status);
        }
      } catch (loadError) {
        if (!cancelled) {
          const message = loadError instanceof Error ? loadError.message : "Unable to load applicant.";
          setError(message);
          if (message.toLowerCase().includes("session") || message.toLowerCase().includes("token")) {
            logout();
          }
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadApplicant();

    return () => {
      cancelled = true;
    };
  }, [id, logout, token]);

  async function handleSave() {
    if (!token || !applicant) {
      return;
    }

    setSaving(true);
    setError("");

    try {
      const updated = await updateApplicantStatus(token, applicant.id, { status: draftStatus });
      setApplicant(updated);
      setDraftStatus(updated.status);
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Unable to save status.");
    } finally {
      setSaving(false);
    }
  }

  async function handleSendEmail() {
    if (!token || !applicant) {
      return;
    }

    setEmailSending(true);
    setEmailError("");
    setEmailSuccess("");

    try {
      const response = await sendApplicantEmailRequest(token, applicant.id, {
        templateId: emailForm.templateId,
        variables: {
          interview_time: emailForm.interview_time || undefined,
          custom_message: emailForm.custom_message || undefined
        }
      });
      setApplicant(response.applicant);
      setEmailSuccess(`Email sent via ${response.email.provider}.`);
    } catch (sendError) {
      setEmailError(sendError instanceof Error ? sendError.message : "Unable to send email.");
    } finally {
      setEmailSending(false);
    }
  }

  async function handleRecomputeScore() {
    if (!token || !applicant) {
      return;
    }

    setSaving(true);
    setError("");

    try {
      const updated = await recomputeApplicantScore(token, applicant.id);
      setApplicant(updated);
      setDraftStatus(updated.status);
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Unable to recompute score.");
    } finally {
      setSaving(false);
    }
  }

  if (!id) {
    return <Navigate to="/admin" replace />;
  }

  return (
    <div>
      <DashboardHeader />
      {loading ? <LoadingState title="Loading applicant" message="Opening applicant detail..." /> : null}
      {!loading && applicant ? (
        <ApplicantDetailPage
          applicant={{ ...applicant, status: draftStatus }}
          isSaving={saving}
          saveError={error}
          onStatusChange={setDraftStatus}
          onSave={handleSave}
          onRecomputeScore={handleRecomputeScore}
          emailForm={emailForm}
          emailSending={emailSending}
          emailError={emailError}
          emailSuccess={emailSuccess}
          onEmailFormChange={setEmailForm}
          onSendEmail={handleSendEmail}
        />
      ) : null}
      {!loading && !applicant ? (
        <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
          <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
            <h1 className="text-xl font-semibold text-slate-900">Applicant not found</h1>
            <p className="mt-2 text-sm text-slate-600">{error || "This applicant record could not be loaded."}</p>
          </div>
        </main>
      ) : null}
    </div>
  );
}
