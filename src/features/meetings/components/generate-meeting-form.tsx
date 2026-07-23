"use client";

import { Sparkles } from "lucide-react";
import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import {
  generateMeetingStructureAction,
} from "@/features/meetings/server/generation-actions";

const initialGenerateMeetingStructureActionState = {
  status: "idle" as const,
};

type GenerateMeetingFormProps = {
  meetingId: string;
  disabled: boolean;
  disabledReason?: string;
  providerLabel: string;
};

export function GenerateMeetingForm({
  meetingId,
  disabled,
  disabledReason,
  providerLabel,
}: GenerateMeetingFormProps) {
  const [state, formAction, pending] = useActionState(
    generateMeetingStructureAction,
    initialGenerateMeetingStructureActionState,
  );

  return (
    <form action={formAction} className="space-y-3">
      <input type="hidden" name="meetingId" value={meetingId} />

      <p className="text-xs font-medium uppercase tracking-wide text-muted">
        Provider: {providerLabel}
      </p>

      <Button
        type="submit"
        disabled={disabled || pending}
      >
        <Sparkles aria-hidden="true" />
        {pending ? "Generating…" : "Generate meeting record"}
      </Button>

      {disabledReason ? (
        <p className="text-sm leading-6 text-muted">
          {disabledReason}
        </p>
      ) : null}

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
    </form>
  );
}
