import type { PropsWithChildren } from "react";
import { Link } from "react-router-dom";

export function Shell({ children }: PropsWithChildren) {
  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200/80 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <Link to="/" className="text-sm font-semibold tracking-[0.16em] text-slate-900 uppercase">
            Restaurant Hiring Hub
          </Link>
          <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
            Carle Place, NY
          </span>
        </div>
      </header>
      {children}
    </div>
  );
}

