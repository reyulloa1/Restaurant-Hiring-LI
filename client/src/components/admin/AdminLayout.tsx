import type { PropsWithChildren } from "react";

export function AdminLayout({ children }: PropsWithChildren) {
  return <div className="min-h-screen bg-slate-50">{children}</div>;
}

