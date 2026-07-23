"use client";

import { Trash2 } from "lucide-react";
import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import {
  deleteMeetingAction,
} from "@/features/meetings/server/actions";

const initialDeleteMeetingActionState = {
  status: "idle" as const,
};

type DeleteMeetingFormProps = {
  meetingId: string;
  meetingTitle: string;
};

export function DeleteMeetingForm({
  meetingId,
  meetingTitle,
}: DeleteMeetingFormProps) {
  const [state, formAction, pending] = useActionState(
    deleteMeetingAction,
    initialDeleteMeetingActionState,
  );

  return (
    <form
      action={formAction}
      className="space-y-3"
      onSubmit={(event) => {
        const confirmed = window.confirm(
          `Delete "${meetingTitle}"? This action cannot be undone.`,
        );

        if (!confirmed) {
          event.preventDefault();
        }
      }}
    >
      <input type="hidden" name="meetingId" value={meetingId} />

      <Button type="submit" variant="danger" disabled={pending}>
        <Trash2 aria-hidden="true" />
        {pending ? "Deleting…" : "Delete meeting"}
      </Button>

      {state.message ? (
        <p role="alert" className="text-sm text-danger">
          {state.message}
        </p>
      ) : null}
    </form>
  );
}
