type LoadingStateProps = {
  title?: string;
  message?: string;
  fullScreen?: boolean;
};

export function LoadingState({
  title = "Loading",
  message = "Please wait a moment.",
  fullScreen = false
}: LoadingStateProps) {
  return (
    <div className={fullScreen ? "flex min-h-screen items-center justify-center bg-slate-50 p-6" : "rounded-3xl border border-slate-200 bg-white p-10"}>
      <div className="mx-auto flex max-w-sm flex-col items-center text-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600" />
        <h2 className="mt-5 text-lg font-semibold text-slate-900">{title}</h2>
        <p className="mt-2 text-sm text-slate-600">{message}</p>
      </div>
    </div>
  );
}

