import { getScoreBand } from "../../lib/admin";
import { classNames } from "../../lib/utils";

export function ScoreBadge({ score }: { score: number }) {
  const band = getScoreBand(score);

  return (
    <div className="space-y-1">
      <div className="text-sm font-semibold text-slate-900">{score}</div>
      <span className={classNames("inline-flex rounded-full px-3 py-1 text-xs font-semibold ring-1", band.tone)}>
        {band.label}
      </span>
    </div>
  );
}

