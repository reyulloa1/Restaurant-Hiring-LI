import type {
  Applicant,
  ApplicantEmailInput,
  ApplicantFilters,
  ApplicantInsertInput,
  ApplicantUpdateInput
} from "@restaurant-hiring-li/shared";
import { env } from "../config/env";
import { supabaseAdmin } from "../lib/supabase";
import { sendApplicantEmail } from "../services/email";
import { computeApplicantScore } from "../services/scoring";

type ApplicantRecord = Applicant;

export async function createApplicant(input: ApplicantInsertInput, resumeFile?: Express.Multer.File) {
  let resumeUrl: string | null = null;

  if (resumeFile) {
    const fileExt = resumeFile.originalname.includes(".")
      ? resumeFile.originalname.slice(resumeFile.originalname.lastIndexOf("."))
      : "";
    const filePath = `${crypto.randomUUID()}${fileExt}`;
    const { error: uploadError } = await supabaseAdmin.storage
      .from(env.SUPABASE_RESUME_BUCKET)
      .upload(filePath, resumeFile.buffer, {
        contentType: resumeFile.mimetype,
        upsert: false
      });

    if (uploadError) {
      throw new Error(`Resume upload failed: ${uploadError.message}`);
    }

    const { data } = supabaseAdmin.storage.from(env.SUPABASE_RESUME_BUCKET).getPublicUrl(filePath);
    resumeUrl = data.publicUrl;
  }

  const payload = {
    ...input,
    resume_url: resumeUrl,
    score: computeApplicantScore({
      ...input,
      resume_url: resumeUrl
    }),
    status: "new"
  };

  const { data, error } = await supabaseAdmin
    .from("applicants")
    .insert(payload)
    .select("*")
    .single<ApplicantRecord>();

  if (error) {
    throw new Error(`Failed to create applicant: ${error.message}`);
  }

  if (env.AUTO_SEND_APPLICATION_RECEIVED) {
    try {
      await sendApplicantEmail({
        templateId: "application_received",
        applicant: data
      });
      await markApplicantEmailSent(data.id, "application_received");
    } catch (emailError) {
      console.error("Auto-send application received email failed", {
        applicantId: data.id,
        error: emailError
      });
    }
  }

  return data;
}

export async function listApplicants(filters: ApplicantFilters) {
  let query = supabaseAdmin.from("applicants").select("*").order("created_at", { ascending: false });

  if (filters.role) {
    query = query.eq("role", filters.role);
  }

  if (filters.status) {
    query = query.eq("status", filters.status);
  }

  if (filters.experience !== undefined) {
    query = query.gte("experience_years", filters.experience);
  }

  if (filters.availability !== undefined) {
    const available = filters.availability === "true";
    query = query.eq("can_work_40_60", available);
  }

  const { data, error } = await query;

  if (error) {
    throw new Error(`Failed to load applicants: ${error.message}`);
  }

  return data as ApplicantRecord[];
}

export async function getApplicantById(id: string) {
  const { data, error } = await supabaseAdmin
    .from("applicants")
    .select("*")
    .eq("id", id)
    .single<ApplicantRecord>();

  if (error) {
    throw new Error(`Failed to load applicant: ${error.message}`);
  }

  return data;
}

export async function updateApplicant(id: string, updates: ApplicantUpdateInput) {
  let nextUpdates: ApplicantUpdateInput = { ...updates };

  if (updates.recompute_score) {
    const applicant = await getApplicantById(id);
    nextUpdates = {
      ...updates,
      score: computeApplicantScore(applicant)
    };
  }

  const { data, error } = await supabaseAdmin
    .from("applicants")
    .update(nextUpdates)
    .eq("id", id)
    .select("*")
    .single<ApplicantRecord>();

  if (error) {
    throw new Error(`Failed to update applicant: ${error.message}`);
  }

  return data;
}

export async function markApplicantEmailSent(id: string, templateId: ApplicantEmailInput["templateId"]) {
  const { error } = await supabaseAdmin
    .from("applicants")
    .update({
      last_email_sent_type: templateId,
      last_email_sent_at: new Date().toISOString()
    })
    .eq("id", id);

  if (error) {
    throw new Error(`Failed to store email tracking: ${error.message}`);
  }
}
