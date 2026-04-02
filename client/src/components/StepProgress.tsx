import { classNames } from "../lib/utils";

type Step = {
  id: number;
  label: string;
};

export function StepProgress({ steps, currentStep }: { steps: Step[]; currentStep: number }) {
  const progress = Math.round((currentStep / steps.length) * 100);

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-slate-900">Application Progress</p>
        <p className="text-sm text-slate-500">{progress}%</p>
      </div>
      <div className="mt-4 h-2 rounded-full bg-slate-100">
        <div className="h-2 rounded-full bg-blue-600 transition-all" style={{ width: `${progress}%` }} />
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-5">
        {steps.map((step) => (
          <div
            key={step.id}
            className={classNames(
              "rounded-2xl border px-3 py-2 text-xs font-medium",
              currentStep >= step.id
                ? "border-blue-200 bg-blue-50 text-blue-700"
                : "border-slate-200 bg-slate-50 text-slate-500"
            )}
          >
            {step.label}
          </div>
        ))}
      </div>
    </div>
  );
}

