"use client";

import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  createMeetingAction,
} from "@/features/meetings/server/actions";

const initialCreateMeetingActionState = {
  status: "idle" as const,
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

export function CreateMeetingForm() {
  const [state, formAction, pending] = useActionState(
    createMeetingAction,
    initialCreateMeetingActionState,
  );

  return (
    <Card className="max-w-3xl">
      <CardContent className="p-6 sm:p-8">
        <form action={formAction} className="space-y-6" noValidate>
          <div className="space-y-2">
            <label htmlFor="title" className="text-sm font-medium">
              Meeting title
            </label>

            <Input
              id="title"
              name="title"
              placeholder="Weekly product review"
              maxLength={200}
              aria-invalid={Boolean(state.fieldErrors?.title)}
              aria-describedby={
                state.fieldErrors?.title ? "title-error" : undefined
              }
              autoFocus
              required
            />

            <div id="title-error">
              <FieldError messages={state.fieldErrors?.title} />
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="rawNotes" className="text-sm font-medium">
              Meeting notes
            </label>

            <Textarea
              id="rawNotes"
              name="rawNotes"
              placeholder="Paste rough notes, discussion points, decisions, and follow-up items."
              className="min-h-72"
              maxLength={100_000}
              aria-invalid={Boolean(state.fieldErrors?.rawNotes)}
              aria-describedby={
                state.fieldErrors?.rawNotes
                  ? "raw-notes-error"
                  : "raw-notes-help"
              }
              required
            />

            <p id="raw-notes-help" className="text-sm text-muted">
              These notes remain the source material for the meeting record.
            </p>

            <div id="raw-notes-error">
              <FieldError messages={state.fieldErrors?.rawNotes} />
            </div>
          </div>

          {state.message ? (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-danger-subtle px-3 py-2 text-sm text-danger"
            >
              {state.message}
            </div>
          ) : null}

          <div className="flex justify-end">
            <Button type="submit" disabled={pending}>
              {pending ? "Creating meeting…" : "Create meeting"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
