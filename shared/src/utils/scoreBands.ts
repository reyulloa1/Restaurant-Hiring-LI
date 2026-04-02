export type ScoreBand = {
  label: "Top Priority" | "Strong Candidate" | "Review Soon" | "Backup Pool" | "Low Priority";
  tone: string;
};

export function getScoreBand(score: number): ScoreBand {
  if (score >= 26) {
    return { label: "Top Priority", tone: "bg-emerald-50 text-emerald-700 ring-emerald-200" };
  }

  if (score >= 21) {
    return { label: "Strong Candidate", tone: "bg-blue-50 text-blue-700 ring-blue-200" };
  }

  if (score >= 16) {
    return { label: "Review Soon", tone: "bg-amber-50 text-amber-700 ring-amber-200" };
  }

  if (score >= 10) {
    return { label: "Backup Pool", tone: "bg-slate-100 text-slate-700 ring-slate-200" };
  }

  return { label: "Low Priority", tone: "bg-rose-50 text-rose-700 ring-rose-200" };
}

