import {
  ArrowRight,
  CheckCircle2,
  FilePenLine,
  ListChecks,
  MessageSquareText,
  Share2,
} from "lucide-react";
import Link from "next/link";

import { LandingHeader } from "@/components/marketing/landing-header";
import { ProductPreview } from "@/components/marketing/product-preview";
import { Reveal } from "@/components/marketing/reveal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const outcomes = [
  "Structured summary",
  "Decisions",
  "Action items",
  "Unresolved questions",
] as const;

const workflow = [
  {
    number: "01",
    title: "Bring the rough notes",
    description:
      "Paste raw notes without cleaning, formatting, or rewriting them first.",
  },
  {
    number: "02",
    title: "Create shared understanding",
    description:
      "ContextDesk separates the signal into a clear, editable meeting document.",
  },
  {
    number: "03",
    title: "Keep the context useful",
    description:
      "Ask follow-up questions, update the document, and share a focused read-only view.",
  },
] as const;

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      <LandingHeader />

      <main>
        <section className="overflow-hidden border-b border-border">
          <div className="mx-auto w-full max-w-7xl px-5 pt-20 pb-16 sm:px-8 sm:pt-28 sm:pb-24">
            <Reveal className="mx-auto max-w-4xl text-center">
              <Badge variant="outline">
                A calmer way to work from meetings
              </Badge>

              <h1 className="text-balance mt-6 text-4xl font-semibold tracking-[-0.04em] text-foreground sm:text-6xl lg:text-7xl">
                Turn rough meeting notes into clear, useful context.
              </h1>

              <p className="text-balance mx-auto mt-6 max-w-2xl text-base leading-7 text-muted sm:text-lg sm:leading-8">
                ContextDesk transforms unstructured notes into decisions,
                action items, unresolved questions, and an editable document
                your team can actually use.
              </p>

              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Button asChild size="lg">
                  <Link href="/signup">
                    Start with your notes
                    <ArrowRight />
                  </Link>
                </Button>

                <Button asChild size="lg" variant="secondary">
                  <Link href="/login">Log in</Link>
                </Button>
              </div>
            </Reveal>

            <Reveal delay={0.12} className="mt-16 sm:mt-24">
              <ProductPreview />
            </Reveal>
          </div>
        </section>

        <section className="border-b border-border bg-surface">
          <div className="mx-auto grid w-full max-w-7xl gap-8 px-5 py-16 sm:px-8 md:grid-cols-[0.8fr_1.2fr] md:py-24">
            <div>
              <p className="text-xs font-semibold tracking-[0.16em] text-muted uppercase">
                From noise to alignment
              </p>

              <h2 className="text-balance mt-4 max-w-lg text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
                A meeting document that improves after the call ends.
              </h2>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {outcomes.map((outcome) => (
                <Card key={outcome}>
                  <CardContent className="flex items-center gap-3 p-4">
                    <CheckCircle2
                      aria-hidden="true"
                      className="size-4 text-muted-strong"
                    />
                    <span className="text-sm font-medium">{outcome}</span>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section className="border-b border-border">
          <div className="mx-auto w-full max-w-7xl px-5 py-16 sm:px-8 md:py-24">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-[0.16em] text-muted uppercase">
                One focused workspace
              </p>

              <h2 className="text-balance mt-4 text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
                Everything important, without another complicated dashboard.
              </h2>
            </div>

            <div className="mt-10 grid gap-4 md:grid-cols-3">
              <Card>
                <CardContent className="p-6">
                  <div className="flex size-10 items-center justify-center rounded-lg border border-border bg-surface-subtle">
                    <FilePenLine className="size-5 text-muted-strong" />
                  </div>
                  <h3 className="mt-5 text-base font-semibold">
                    Editable by default
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-muted">
                    AI gives you a strong first structure. You remain in
                    control of the final document.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex size-10 items-center justify-center rounded-lg border border-border bg-surface-subtle">
                    <MessageSquareText className="size-5 text-muted-strong" />
                  </div>
                  <h3 className="mt-5 text-base font-semibold">
                    Chat with the context
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-muted">
                    Ask targeted follow-up questions grounded in the meeting,
                    not generic model memory.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex size-10 items-center justify-center rounded-lg border border-border bg-surface-subtle">
                    <Share2 className="size-5 text-muted-strong" />
                  </div>
                  <h3 className="mt-5 text-base font-semibold">
                    Share only what matters
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-muted">
                    Create a clean read-only page without exposing private chat
                    history or workspace data.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        <section className="border-b border-border bg-surface">
          <div className="mx-auto w-full max-w-7xl px-5 py-16 sm:px-8 md:py-24">
            <div className="grid gap-12 lg:grid-cols-[0.75fr_1.25fr]">
              <div>
                <Badge variant="outline">Simple workflow</Badge>
                <h2 className="text-balance mt-4 text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
                  Less meeting administration. More useful follow-through.
                </h2>
              </div>

              <div className="divide-y divide-border border-y border-border">
                {workflow.map((step) => (
                  <div
                    key={step.number}
                    className="grid gap-3 py-6 sm:grid-cols-[64px_1fr]"
                  >
                    <p className="font-mono text-xs text-muted">
                      {step.number}
                    </p>
                    <div>
                      <h3 className="text-base font-semibold">{step.title}</h3>
                      <p className="mt-2 max-w-xl text-sm leading-6 text-muted">
                        {step.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section>
          <div className="mx-auto w-full max-w-7xl px-5 py-16 sm:px-8 md:py-24">
            <div className="rounded-2xl border border-border-strong bg-[#eeeeea] px-6 py-12 text-center sm:px-10 sm:py-16">
              <ListChecks
                aria-hidden="true"
                className="mx-auto size-6 text-muted-strong"
              />

              <h2 className="text-balance mx-auto mt-5 max-w-2xl text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
                Leave every meeting with something people can use.
              </h2>

              <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-muted sm:text-base">
                Start with the notes you already have. ContextDesk handles the
                structure without turning your workflow into another project.
              </p>

              <Button asChild className="mt-7" size="lg">
                <Link href="/signup">
                  Create your workspace
                  <ArrowRight />
                </Link>
              </Button>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-5 py-8 text-sm text-muted sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p>© 2026 ContextDesk</p>

          <div className="flex gap-5">
            <Link href="/login" className="hover:text-foreground">
              Log in
            </Link>
            <Link href="/signup" className="hover:text-foreground">
              Sign up
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
