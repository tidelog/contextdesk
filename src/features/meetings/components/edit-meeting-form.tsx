"use client";

import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  updateMeetingAction,
} from "@/features/meetings/server/actions";

const initialUpdateMeetingActionState = {
  status: "idle" as const,
};

type EditMeetingFormProps = {
  meetingId: string;
  initialTitle: string;
  initialRawNotes: string;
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

export function EditMeetingForm({
  meetingId,
  initialTitle,
  initialRawNotes,
}: EditMeetingFormProps) {
  const [state, formAction, pending] = useActionState(
    updateMeetingAction,
    initialUpdateMeetingActionState,
  );

  return (
    <form action={formAction} className="space-y-6" noValidate>
      <input type="hidden" name="meetingId" value={meetingId} />

      <div className="space-y-2">
        <label htmlFor="meeting-title" className="text-sm font-medium">
          Meeting title
        </label>

        <Input
          id="meeting-title"
          name="title"
          defaultValue={initialTitle}
          maxLength={200}
          aria-invalid={Boolean(state.fieldErrors?.title)}
          aria-describedby={
            state.fieldErrors?.title
              ? "meeting-title-error"
              : undefined
          }
          required
        />

        <div id="meeting-title-error">
          <FieldError messages={state.fieldErrors?.title} />
        </div>
      </div>

      <div className="space-y-2">
        <label htmlFor="meeting-notes" className="text-sm font-medium">
          Raw notes
        </label>

        <Textarea
          id="meeting-notes"
          name="rawNotes"
          defaultValue={initialRawNotes}
          className="min-h-80"
          maxLength={100_000}
          aria-invalid={Boolean(state.fieldErrors?.rawNotes)}
          aria-describedby={
            state.fieldErrors?.rawNotes
              ? "meeting-notes-error"
              : "meeting-notes-help"
          }
          required
        />

        <p id="meeting-notes-help" className="text-sm text-muted">
          These notes remain the source material for the structured record.
        </p>

        <div id="meeting-notes-error">
          <FieldError messages={state.fieldErrors?.rawNotes} />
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

      <div className="flex justify-end">
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : "Save meeting"}
        </Button>
      </div>
    </form>
  );
}
