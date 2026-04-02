import { cultureFitQuestions, getRoleConfig } from "@restaurant-hiring-li/shared";
import { useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { FormField } from "../components/FormField";
import { QuestionRenderer } from "../components/QuestionRenderer";
import { ResumeUpload } from "../components/ResumeUpload";
import { StepProgress } from "../components/StepProgress";
import { submitApplication } from "../lib/api";
import type { FormErrors, ApplicationFormValues } from "../types/application";

const steps = [
  { id: 1, label: "Basic Info" },
  { id: 2, label: "Experience" },
  { id: 3, label: "Availability" },
  { id: 4, label: "Questions" },
  { id: 5, label: "Review" }
];

function createInitialValues(roleId: string): ApplicationFormValues {
  return {
    name: "",
    phone: "",
    email: "",
    role: roleId,
    experience_years: "",
    most_recent_employer: "",
    work_history: "",
    resume: null,
    can_work_40_60: "",
    start_date: "",
    nights_weekends: "",
    interview_time_1: "",
    interview_time_2: "",
    interview_time_3: "",
    screening_answers: {},
    culture_answers: {}
  };
}

function formatBoolean(value: string) {
  if (value === "yes") {
    return "Yes";
  }

  if (value === "no") {
    return "No";
  }

  return "Not provided";
}

function validateStep(step: number, values: ApplicationFormValues, questionIds: string[], cultureIds: string[]) {
  const errors: FormErrors = {};

  if (step === 1) {
    if (!values.name.trim()) errors.name = "Name is required.";
    if (!values.phone.trim()) errors.phone = "Phone is required.";
    if (!values.email.trim()) errors.email = "Email is required.";
    if (values.email && !/^\S+@\S+\.\S+$/.test(values.email)) errors.email = "Enter a valid email.";
  }

  if (step === 2) {
    if (!values.experience_years.trim()) errors.experience_years = "Experience is required.";
    if (values.resume) {
      const validTypes = [
        "application/pdf",
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
      ];

      if (!validTypes.includes(values.resume.type)) {
        errors.resume = "Resume must be a PDF or Word document.";
      }
    }
  }

  if (step === 3) {
    if (!values.can_work_40_60) errors.can_work_40_60 = "Please select an option.";
    if (!values.start_date.trim()) errors.start_date = "Start date is required.";
    if (!values.nights_weekends) errors.nights_weekends = "Please select an option.";
    if (!values.interview_time_1.trim()) errors.interview_time_1 = "First interview preference is required.";
    if (!values.interview_time_2.trim()) errors.interview_time_2 = "Second interview preference is required.";
    if (!values.interview_time_3.trim()) errors.interview_time_3 = "Third interview preference is required.";
  }

  if (step === 4) {
    for (const questionId of questionIds) {
      if (!values.screening_answers[questionId]?.trim()) {
        errors[`screening_answers.${questionId}`] = "This question is required.";
      }
    }

    for (const questionId of cultureIds) {
      if (!values.culture_answers[questionId]?.trim()) {
        errors[`culture_answers.${questionId}`] = "This question is required.";
      }
    }
  }

  return errors;
}

export function ApplyPage() {
  const { roleId = "" } = useParams();
  const role = getRoleConfig(roleId);
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [values, setValues] = useState<ApplicationFormValues>(() => createInitialValues(roleId));
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const questionIds = role?.screeningQuestions.map((question) => question.id) ?? [];
  const cultureIds = cultureFitQuestions.map((question) => question.id);

  if (!role) {
    return <Navigate to="/" replace />;
  }

  function updateField<K extends keyof ApplicationFormValues>(field: K, value: ApplicationFormValues[K]) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: "" }));
  }

  function updateAnswer(group: "screening_answers" | "culture_answers", id: string, value: string) {
    setValues((current) => ({
      ...current,
      [group]: {
        ...current[group],
        [id]: value
      }
    }));
    setErrors((current) => ({ ...current, [`${group}.${id}`]: "" }));
  }

  function handleNext() {
    const nextErrors = validateStep(currentStep, values, questionIds, cultureIds);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setCurrentStep((step) => Math.min(step + 1, steps.length));
  }

  function handlePrevious() {
    setCurrentStep((step) => Math.max(step - 1, 1));
  }

  async function handleSubmit() {
    const finalErrors = {
      ...validateStep(1, values, questionIds, cultureIds),
      ...validateStep(2, values, questionIds, cultureIds),
      ...validateStep(3, values, questionIds, cultureIds),
      ...validateStep(4, values, questionIds, cultureIds)
    };

    setErrors(finalErrors);

    if (Object.keys(finalErrors).length > 0) {
      setCurrentStep(1);
      return;
    }

    setSubmitError("");
    setIsSubmitting(true);

    try {
      await submitApplication(values);
      navigate("/success");
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Unable to submit application.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="grid gap-6 lg:grid-cols-[0.9fr_1.4fr]">
        <aside className="space-y-4">
          <StepProgress steps={steps} currentStep={currentStep} />
          <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-semibold text-slate-900">{role.title}</p>
            <p className="mt-2 text-sm text-slate-600">{role.summary}</p>
            <div className="mt-4 flex flex-wrap gap-2 text-xs text-slate-500">
              <span className="rounded-full bg-slate-100 px-3 py-1">{role.department}</span>
              <span className="rounded-full bg-slate-100 px-3 py-1">{role.wageRange}</span>
              <span className="rounded-full bg-slate-100 px-3 py-1">{role.location}</span>
            </div>
            <Link to={`/roles/${role.id}`} className="mt-4 inline-block text-sm font-medium text-blue-700">
              Review role details
            </Link>
          </section>
        </aside>

        <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          {currentStep === 1 ? (
            <div className="space-y-5">
              <div>
                <h1 className="text-2xl font-semibold text-slate-900">Basic Info</h1>
                <p className="mt-2 text-sm text-slate-600">Tell us where to reach you.</p>
              </div>
              <FormField label="Full name" htmlFor="name" error={errors.name}>
                <input
                  id="name"
                  className="w-full border-0 bg-transparent p-0 text-sm text-slate-900 outline-none"
                  value={values.name}
                  onChange={(event) => updateField("name", event.target.value)}
                />
              </FormField>
              <FormField label="Phone number" htmlFor="phone" error={errors.phone}>
                <input
                  id="phone"
                  inputMode="tel"
                  className="w-full border-0 bg-transparent p-0 text-sm text-slate-900 outline-none"
                  value={values.phone}
                  onChange={(event) => updateField("phone", event.target.value)}
                />
              </FormField>
              <FormField label="Email" htmlFor="email" error={errors.email}>
                <input
                  id="email"
                  type="email"
                  className="w-full border-0 bg-transparent p-0 text-sm text-slate-900 outline-none"
                  value={values.email}
                  onChange={(event) => updateField("email", event.target.value)}
                />
              </FormField>
            </div>
          ) : null}

          {currentStep === 2 ? (
            <div className="space-y-5">
              <div>
                <h2 className="text-2xl font-semibold text-slate-900">Experience</h2>
                <p className="mt-2 text-sm text-slate-600">Share enough context for a fast review.</p>
              </div>
              <FormField label="Years of experience" htmlFor="experience_years" error={errors.experience_years}>
                <input
                  id="experience_years"
                  inputMode="decimal"
                  className="w-full border-0 bg-transparent p-0 text-sm text-slate-900 outline-none"
                  value={values.experience_years}
                  onChange={(event) => updateField("experience_years", event.target.value)}
                />
              </FormField>
              <FormField label="Most recent employer" htmlFor="most_recent_employer">
                <input
                  id="most_recent_employer"
                  className="w-full border-0 bg-transparent p-0 text-sm text-slate-900 outline-none"
                  value={values.most_recent_employer}
                  onChange={(event) => updateField("most_recent_employer", event.target.value)}
                />
              </FormField>
              <FormField label="Short work history" htmlFor="work_history">
                <textarea
                  id="work_history"
                  rows={5}
                  className="w-full border-0 bg-transparent p-0 text-sm leading-6 text-slate-900 outline-none"
                  placeholder="List recent restaurants, roles, and anything relevant we should know."
                  value={values.work_history}
                  onChange={(event) => updateField("work_history", event.target.value)}
                />
              </FormField>
              <ResumeUpload file={values.resume} error={errors.resume} onChange={(file) => updateField("resume", file)} />
            </div>
          ) : null}

          {currentStep === 3 ? (
            <div className="space-y-5">
              <div>
                <h2 className="text-2xl font-semibold text-slate-900">Availability</h2>
                <p className="mt-2 text-sm text-slate-600">We use this to screen scheduling fit quickly.</p>
              </div>
              <FormField label="Can you work 40–60 hours per week?" htmlFor="can_work_40_60" error={errors.can_work_40_60}>
                <select
                  id="can_work_40_60"
                  className="w-full border-0 bg-transparent p-0 text-sm text-slate-900 outline-none"
                  value={values.can_work_40_60}
                  onChange={(event) => updateField("can_work_40_60", event.target.value)}
                >
                  <option value="">Select one</option>
                  <option value="yes">Yes</option>
                  <option value="no">No</option>
                </select>
              </FormField>
              <FormField label="How soon can you start?" htmlFor="start_date" error={errors.start_date}>
                <select
                  id="start_date"
                  className="w-full border-0 bg-transparent p-0 text-sm text-slate-900 outline-none"
                  value={values.start_date}
                  onChange={(event) => updateField("start_date", event.target.value)}
                >
                  <option value="">Select one</option>
                  <option value="immediate">Immediate</option>
                  <option value="1_week">Within 1 week</option>
                  <option value="2_weeks">Within 2 weeks</option>
                  <option value="later">Later</option>
                </select>
              </FormField>
              <FormField label="Available nights and weekends?" htmlFor="nights_weekends" error={errors.nights_weekends}>
                <select
                  id="nights_weekends"
                  className="w-full border-0 bg-transparent p-0 text-sm text-slate-900 outline-none"
                  value={values.nights_weekends}
                  onChange={(event) => updateField("nights_weekends", event.target.value)}
                >
                  <option value="">Select one</option>
                  <option value="yes">Yes</option>
                  <option value="no">No</option>
                </select>
              </FormField>
              <div className="grid gap-5 sm:grid-cols-3">
                <FormField label="Interview choice 1" htmlFor="interview_time_1" error={errors.interview_time_1}>
                  <input
                    id="interview_time_1"
                    className="w-full border-0 bg-transparent p-0 text-sm text-slate-900 outline-none"
                    placeholder="Mon 10am"
                    value={values.interview_time_1}
                    onChange={(event) => updateField("interview_time_1", event.target.value)}
                  />
                </FormField>
                <FormField label="Interview choice 2" htmlFor="interview_time_2" error={errors.interview_time_2}>
                  <input
                    id="interview_time_2"
                    className="w-full border-0 bg-transparent p-0 text-sm text-slate-900 outline-none"
                    placeholder="Tue 2pm"
                    value={values.interview_time_2}
                    onChange={(event) => updateField("interview_time_2", event.target.value)}
                  />
                </FormField>
                <FormField label="Interview choice 3" htmlFor="interview_time_3" error={errors.interview_time_3}>
                  <input
                    id="interview_time_3"
                    className="w-full border-0 bg-transparent p-0 text-sm text-slate-900 outline-none"
                    placeholder="Wed 11am"
                    value={values.interview_time_3}
                    onChange={(event) => updateField("interview_time_3", event.target.value)}
                  />
                </FormField>
              </div>
            </div>
          ) : null}

          {currentStep === 4 ? (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-semibold text-slate-900">Screening Questions</h2>
                <p className="mt-2 text-sm text-slate-600">A few short answers help us prioritize the right applicants.</p>
              </div>
              <div className="space-y-5">
                {role.screeningQuestions.map((question) => (
                  <QuestionRenderer
                    key={question.id}
                    question={question}
                    value={values.screening_answers[question.id] ?? ""}
                    error={errors[`screening_answers.${question.id}`]}
                    onChange={(value) => updateAnswer("screening_answers", question.id, value)}
                  />
                ))}
              </div>
              <div className="border-t border-slate-200 pt-6">
                <h3 className="text-lg font-semibold text-slate-900">Culture Fit</h3>
                <div className="mt-4 space-y-5">
                  {cultureFitQuestions.map((question) => (
                    <QuestionRenderer
                      key={question.id}
                      question={question}
                      value={values.culture_answers[question.id] ?? ""}
                      error={errors[`culture_answers.${question.id}`]}
                      onChange={(value) => updateAnswer("culture_answers", question.id, value)}
                    />
                  ))}
                </div>
              </div>
            </div>
          ) : null}

          {currentStep === 5 ? (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-semibold text-slate-900">Review + Submit</h2>
                <p className="mt-2 text-sm text-slate-600">Take a final look before sending your application.</p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl bg-slate-50 p-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">Basic Info</p>
                  <p className="mt-3 text-sm text-slate-700">{values.name || "No name provided"}</p>
                  <p className="mt-1 text-sm text-slate-700">{values.phone || "No phone provided"}</p>
                  <p className="mt-1 text-sm text-slate-700">{values.email || "No email provided"}</p>
                </div>
                <div className="rounded-2xl bg-slate-50 p-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">Experience</p>
                  <p className="mt-3 text-sm text-slate-700">Experience: {values.experience_years || "Not provided"} years</p>
                  <p className="mt-1 text-sm text-slate-700">Recent employer: {values.most_recent_employer || "Not provided"}</p>
                  <p className="mt-1 text-sm text-slate-700">Resume: {values.resume?.name ?? "Not uploaded"}</p>
                </div>
                <div className="rounded-2xl bg-slate-50 p-4 sm:col-span-2">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">Availability</p>
                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    <p className="text-sm text-slate-700">40–60 hours: {formatBoolean(values.can_work_40_60)}</p>
                    <p className="text-sm text-slate-700">Start date: {values.start_date || "Not provided"}</p>
                    <p className="text-sm text-slate-700">Nights/weekends: {formatBoolean(values.nights_weekends)}</p>
                    <p className="text-sm text-slate-700">
                      Interview windows: {[values.interview_time_1, values.interview_time_2, values.interview_time_3].filter(Boolean).join(", ") || "Not provided"}
                    </p>
                  </div>
                </div>
              </div>
              {submitError ? <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">{submitError}</p> : null}
            </div>
          ) : null}

          <div className="mt-8 flex flex-col-reverse gap-3 border-t border-slate-200 pt-6 sm:flex-row sm:justify-between">
            <button
              type="button"
              onClick={handlePrevious}
              disabled={currentStep === 1 || isSubmitting}
              className="rounded-2xl border border-slate-200 px-5 py-3 text-sm font-medium text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Previous
            </button>
            {currentStep < steps.length ? (
              <button
                type="button"
                onClick={handleNext}
                className="rounded-2xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
              >
                Next
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="rounded-2xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isSubmitting ? "Submitting..." : "Submit Application"}
              </button>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
