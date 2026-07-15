import Link from "next/link";

import { PageShell } from "@/components/layout/page-shell";

export default function HomePage() {
  return (
    <PageShell
      title="ContextDesk"
      description="Turn rough meeting notes into structured, useful working documents."
    >
      <div className="flex flex-wrap gap-3">
        <Link
          href="/signup"
          className="rounded-lg bg-zinc-950 px-4 py-2 text-sm font-medium text-white"
        >
          Create account
        </Link>
        <Link
          href="/login"
          className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-900"
        >
          Log in
        </Link>
      </div>
    </PageShell>
  );
}
