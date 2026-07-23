"use client";

import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  updateMeetingDocumentAction,
} from "@/features/meetings/server/actions";

const initialUpdateMeetingDocumentActionState = {
  status: "idle" as const,
};

type MeetingDocumentFormProps = {
  meetingId: string;
  initialSummary: string;
  initialEditableContent: string;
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

export function MeetingDocumentForm({
  meetingId,
  initialSummary,
  initialEditableContent,
}: MeetingDocumentFormProps) {
  const [state, formAction, pending] = useActionState(
    updateMeetingDocumentAction,
    initialUpdateMeetingDocumentActionState,
  );

  return (
    <form action={formAction} className="space-y-6" noValidate>
      <input type="hidden" name="meetingId" value={meetingId} />

      <div className="space-y-2">
        <label htmlFor="meeting-summary" className="text-sm font-medium">
          Summary
        </label>

        <Textarea
          id="meeting-summary"
          name="summary"
          defaultValue={initialSummary}
          className="min-h-40"
          maxLength={20_000}
          placeholder="Add a concise summary of the meeting."
          aria-invalid={Boolean(state.fieldErrors?.summary)}
          aria-describedby={
            state.fieldErrors?.summary
              ? "meeting-summary-error"
              : "meeting-summary-help"
          }
        />

        <p id="meeting-summary-help" className="text-sm text-muted">
          Capture the main context and outcome of the discussion.
        </p>

        <div id="meeting-summary-error">
          <FieldError messages={state.fieldErrors?.summary} />
        </div>
      </div>

      <div className="space-y-2">
        <label
          htmlFor="meeting-document"
          className="text-sm font-medium"
        >
          Structured document
        </label>

        <Textarea
          id="meeting-document"
          name="editableContent"
          defaultValue={initialEditableContent}
          className="min-h-80"
          maxLength={100_000}
          placeholder="Write the complete editable meeting record."
          aria-invalid={Boolean(state.fieldErrors?.editableContent)}
          aria-describedby={
            state.fieldErrors?.editableContent
              ? "meeting-document-error"
              : "meeting-document-help"
          }
        />

        <p id="meeting-document-help" className="text-sm text-muted">
          This remains editable independently from the original notes.
        </p>

        <div id="meeting-document-error">
          <FieldError messages={state.fieldErrors?.editableContent} />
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
          {pending ? "Saving…" : "Save document"}
        </Button>
      </div>
    </form>
  );
}
