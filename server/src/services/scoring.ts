import type { Applicant, ApplicantInsertInput } from "@restaurant-hiring-li/shared";
import { roleKeywordGroups } from "../config/keywords";

type ScoreableApplicant = Pick<
  Applicant,
  | "role"
  | "experience_years"
  | "can_work_40_60"
  | "start_date"
  | "nights_weekends"
  | "resume_url"
  | "screening_answers"
  | "culture_answers"
>;

type AvailabilityTier = "all" | "partial" | "none";
type StartDateTier = "immediate" | "1_week" | "2_weeks" | "later";

const objectiveWeights = {
  can_work_40_60: 5,
  resume_url: 1
} as const;

export function computeApplicantScore(applicant: ScoreableApplicant) {
  const objectiveScore = scoreObjectiveFields(applicant);
  const responseScore = scoreScreeningResponses(applicant);
  const keywordBonus = scoreKeywordBonus(applicant);
  return Math.min(30, objectiveScore + responseScore + keywordBonus);
}

export function scoreObjectiveFields(applicant: ScoreableApplicant) {
  let score = 0;

  if (applicant.can_work_40_60) {
    score += objectiveWeights.can_work_40_60;
  }

  const startDateTier = normalizeStartDate(applicant.start_date);
  const availabilityTier = normalizeNightWeekendAvailability(applicant.nights_weekends);
  const experienceBucket = scoreExperience(applicant.experience_years);

  score +=
    {
      immediate: 4,
      "1_week": 3,
      "2_weeks": 2,
      later: 0
    }[startDateTier];

  score +=
    {
      all: 4,
      partial: 2,
      none: 0
    }[availabilityTier];

  score += experienceBucket;

  if (applicant.resume_url) {
    score += objectiveWeights.resume_url;
  }

  return Math.min(20, score);
}

export function scoreScreeningResponses(applicant: ScoreableApplicant) {
  const answers = [
    ...Object.values(applicant.screening_answers ?? {}),
    ...Object.values(applicant.culture_answers ?? {})
  ]
    .map(stringifyAnswer)
    .filter(Boolean);

  if (answers.length === 0) {
    return 0;
  }

  let total = 0;

  for (const answer of answers.slice(0, 4)) {
    total += scoreSingleResponse(answer);
  }

  return Math.min(8, total);
}

export function scoreKeywordBonus(applicant: ScoreableApplicant) {
  const keywordGroups = roleKeywordGroups[applicant.role] ?? {};
  const keyResponses = Object.values(applicant.screening_answers ?? {})
    .slice(0, 3)
    .map(stringifyAnswer)
    .join(" ")
    .toLowerCase();

  if (!keyResponses.trim()) {
    return 0;
  }

  let matchedGroups = 0;

  for (const keywords of Object.values(keywordGroups)) {
    if (keywords.some((keyword) => keyResponses.includes(keyword))) {
      matchedGroups += 1;
    }
  }

  if (matchedGroups >= 3) {
    return 2;
  }

  if (matchedGroups >= 2) {
    return 1;
  }

  return 0;
}

function scoreSingleResponse(answer: string) {
  const normalized = answer.toLowerCase();
  const communicationTerms = ["communicate", "notify", "tell", "inform", "explain", "update"];
  const awarenessTerms = ["notice", "aware", "timing", "attention", "listen", "detail"];
  const standardsTerms = ["quality", "standard", "correct", "fix", "refire", "remake"];
  const teamworkTerms = ["team", "help", "support", "chef", "expo", "manager", "together"];
  const negativeTerms = ["send it", "ignore", "blame", "whatever", "doesn't matter"];

  const themesMatched = [
    communicationTerms,
    awarenessTerms,
    standardsTerms,
    teamworkTerms
  ].filter((group) => group.some((term) => normalized.includes(term))).length;

  if (negativeTerms.some((term) => normalized.includes(term))) {
    return 0;
  }

  if (themesMatched >= 3) {
    return 3;
  }

  if (themesMatched >= 2) {
    return 2;
  }

  if (themesMatched >= 1) {
    return 1;
  }

  return 0;
}

function normalizeStartDate(value: string): StartDateTier {
  const normalized = value.trim().toLowerCase();

  if (["immediate", "asap", "right away", "now", "immediately"].includes(normalized)) {
    return "immediate";
  }

  if (["1_week", "1 week", "one week", "within a week"].includes(normalized)) {
    return "1_week";
  }

  if (["2_weeks", "2 weeks", "two weeks"].includes(normalized)) {
    return "2_weeks";
  }

  return "later";
}

function normalizeNightWeekendAvailability(value: ApplicantInsertInput["nights_weekends"]): AvailabilityTier {
  if (typeof value === "boolean") {
    return value ? "all" : "none";
  }

  const normalized = String(value).trim().toLowerCase();

  if (["all", "yes", "true", "full"].includes(normalized)) {
    return "all";
  }

  if (["partial", "some", "sometimes"].includes(normalized)) {
    return "partial";
  }

  return "none";
}

function scoreExperience(value: number) {
  if (value >= 5) {
    return 6;
  }

  if (value >= 3) {
    return 5;
  }

  if (value >= 1) {
    return 3;
  }

  return 1;
}

function stringifyAnswer(value: unknown) {
  if (typeof value === "string") {
    return value;
  }

  if (Array.isArray(value)) {
    return value.join(" ");
  }

  if (typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }

  return "";
}
