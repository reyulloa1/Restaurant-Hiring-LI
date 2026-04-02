import { applicantFilterSchema, applicantInsertSchema, type ApplicantFilters, type ApplicantInsertInput } from "@restaurant-hiring-li/shared";

function parseJsonRecord(value: unknown) {
  if (typeof value !== "string") {
    return value;
  }

  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
}

function parseBooleanString(value: unknown) {
  if (value === "true") {
    return true;
  }

  if (value === "false") {
    return false;
  }

  return value;
}

export function normalizeApplicantInput(body: Record<string, unknown>): ApplicantInsertInput {
  return applicantInsertSchema.parse({
    ...body,
    can_work_40_60: parseBooleanString(body.can_work_40_60),
    nights_weekends: parseBooleanString(body.nights_weekends),
    screening_answers: parseJsonRecord(body.screening_answers),
    culture_answers: parseJsonRecord(body.culture_answers)
  });
}

export function normalizeApplicantFilters(query: Record<string, unknown>): ApplicantFilters {
  return applicantFilterSchema.parse(query);
}

