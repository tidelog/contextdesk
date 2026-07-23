"use client";

import { Trash2 } from "lucide-react";
import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  createDecisionAction,
  deleteDecisionAction,
} from "@/features/meetings/server/decision-actions";

const initialCreateDecisionActionState = {
  status: "idle" as const,
};

type Decision = {
  id: string;
  content: string;
  position: number;
};

type DecisionsPanelProps = {
  meetingId: string;
  decisions: Decision[];
};

function FieldError({ messages }: { messages?: string[] }) {
  if (!messages?.length) {
    return null;
  }

  return (
    <p className="text-sm text-danger" role="alert">
      {messages[0]}
    </p>
  );
}

export function DecisionsPanel({
  meetingId,
  decisions,
}: DecisionsPanelProps) {
  const [state, formAction, pending] = useActionState(
    createDecisionAction,
    initialCreateDecisionActionState,
  );

  return (
    <div className="space-y-6">
      <form action={formAction} className="space-y-4" noValidate>
        <input type="hidden" name="meetingId" value={meetingId} />

        <div className="space-y-2">
          <label
            htmlFor="decision-content"
            className="text-sm font-medium"
          >
            Decision
          </label>

          <Textarea
            id="decision-content"
            name="content"
            className="min-h-28"
            placeholder="Record a decision made during the meeting."
            maxLength={10_000}
            aria-invalid={Boolean(state.fieldErrors?.content)}
            aria-describedby={
              state.fieldErrors?.content
                ? "decision-content-error"
                : undefined
            }
            required
          />

          <div id="decision-content-error">
            <FieldError messages={state.fieldErrors?.content} />
          </div>
        </div>

        {state.message ? (
          <div
            role={state.status === "error" ? "alert" : "status"}
            className={
              state.status === "error"
                ? "rounded-lg border border-red-200 bg-danger-subtle px-3 py-2 text-sm text-danger"
                : "rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800"
            }
          >
            {state.message}
          </div>
        ) : null}

        <Button type="submit" disabled={pending}>
          {pending ? "Adding…" : "Add decision"}
        </Button>
      </form>

      {decisions.length > 0 ? (
        <ol className="space-y-3">
          {decisions.map((decision, index) => (
            <li
              key={decision.id}
              className="flex items-start gap-4 rounded-xl border border-border p-4"
            >
              <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-surface-subtle text-xs font-semibold text-muted-strong">
                {index + 1}
              </div>

              <p className="min-w-0 flex-1 whitespace-pre-wrap text-sm leading-6 text-foreground">
                {decision.content}
              </p>

              <form action={deleteDecisionAction}>
                <input
                  type="hidden"
                  name="meetingId"
                  value={meetingId}
                />
                <input
                  type="hidden"
                  name="decisionId"
                  value={decision.id}
                />

                <Button
                  type="submit"
                  size="icon"
                  variant="ghost"
                  aria-label={`Delete decision ${index + 1}`}
                >
                  <Trash2 aria-hidden="true" />
                </Button>
              </form>
            </li>
          ))}
        </ol>
      ) : (
        <p className="text-sm text-muted">
          No decisions have been recorded.
        </p>
      )}
    </div>
  );
}
