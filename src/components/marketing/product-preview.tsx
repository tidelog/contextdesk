import {
  CheckCircle2,
  CircleHelp,
  ListChecks,
  MessageSquareText,
  MoreHorizontal,
  Sparkles,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

const actionItems = [
  {
    task: "Share revised onboarding flow",
    owner: "Maya",
  },
  {
    task: "Confirm analytics event names",
    owner: "Jon",
  },
];

export function ProductPreview() {
  return (
    <div className="relative mx-auto w-full max-w-5xl">
      <div className="absolute inset-x-12 top-8 -bottom-5 rounded-[2rem] bg-black/[0.035] blur-2xl" />

      <Card className="relative overflow-hidden rounded-2xl border-border-strong shadow-[0_24px_80px_rgb(0_0_0/0.10)]">
        <div className="flex h-12 items-center justify-between border-b border-border px-4 sm:px-5">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex gap-1.5" aria-hidden="true">
              <span className="size-2.5 rounded-full bg-zinc-300" />
              <span className="size-2.5 rounded-full bg-zinc-300" />
              <span className="size-2.5 rounded-full bg-zinc-300" />
            </div>

            <p className="truncate text-xs font-medium text-muted-strong">
              Product sync · 15 July
            </p>
          </div>

          <MoreHorizontal
            aria-hidden="true"
            className="size-4 text-muted"
          />
        </div>

        <div className="grid min-h-[480px] md:grid-cols-[1fr_280px]">
          <article className="p-5 sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <Badge variant="outline">Structured meeting</Badge>
                <h2 className="mt-4 text-xl font-semibold tracking-tight sm:text-2xl">
                  Product onboarding review
                </h2>
                <p className="mt-2 text-sm text-muted">
                  42 minutes · 4 participants
                </p>
              </div>

              <Badge variant="success">
                <Sparkles aria-hidden="true" className="mr-1 size-3" />
                Processed
              </Badge>
            </div>

            <section className="mt-8">
              <div className="flex items-center gap-2">
                <MessageSquareText className="size-4 text-muted-strong" />
                <h3 className="text-sm font-semibold">Summary</h3>
              </div>

              <p className="mt-3 max-w-2xl text-sm leading-7 text-muted-strong">
                The team agreed to simplify the first-run experience around
                one primary workflow. Advanced configuration will move behind
                progressive disclosure, while analytics coverage is completed
                before release.
              </p>
            </section>

            <section className="mt-8 border-t border-border pt-6">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="size-4 text-muted-strong" />
                <h3 className="text-sm font-semibold">Decisions</h3>
              </div>

              <ul className="mt-3 space-y-3 text-sm leading-6 text-muted-strong">
                <li className="flex gap-3">
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-zinc-400" />
                  Reduce onboarding from five steps to three.
                </li>
                <li className="flex gap-3">
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-zinc-400" />
                  Keep workspace templates optional during account creation.
                </li>
              </ul>
            </section>

            <section className="mt-8 border-t border-border pt-6">
              <div className="flex items-center gap-2">
                <ListChecks className="size-4 text-muted-strong" />
                <h3 className="text-sm font-semibold">Action items</h3>
              </div>

              <div className="mt-3 divide-y divide-border rounded-xl border border-border">
                {actionItems.map((item) => (
                  <div
                    key={item.task}
                    className="flex items-center justify-between gap-4 px-4 py-3"
                  >
                    <p className="text-sm text-muted-strong">{item.task}</p>
                    <Badge>{item.owner}</Badge>
                  </div>
                ))}
              </div>
            </section>
          </article>

          <aside className="hidden border-l border-border bg-[#fafaf8] p-5 md:block">
            <p className="text-xs font-semibold tracking-wide text-muted uppercase">
              Ask this meeting
            </p>

            <div className="mt-4 rounded-xl border border-border bg-surface p-4">
              <p className="text-sm font-medium">
                What could block the release?
              </p>

              <p className="mt-3 text-sm leading-6 text-muted">
                The main dependency is analytics coverage. The team also needs
                final confirmation that existing templates remain compatible.
              </p>
            </div>

            <div className="mt-5">
              <div className="flex items-center gap-2">
                <CircleHelp className="size-4 text-muted-strong" />
                <p className="text-sm font-semibold">Open questions</p>
              </div>

              <p className="mt-3 text-sm leading-6 text-muted">
                Should returning users see the new flow, or only newly created
                workspaces?
              </p>
            </div>
          </aside>
        </div>
      </Card>
    </div>
  );
}
