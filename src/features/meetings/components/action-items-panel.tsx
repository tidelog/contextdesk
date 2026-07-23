"use client";

import { Check, RotateCcw, Trash2 } from "lucide-react";
import { useActionState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  createActionItemAction,
  deleteActionItemAction,
  toggleActionItemAction,
} from "@/features/meetings/server/action-item-actions";

const initialCreateActionItemActionState = {
  status: "idle" as const,
};

type ActionItem = {
  id: string;
  title: string;
  description: string | null;
  status: "TODO" | "IN_PROGRESS" | "DONE" | "CANCELLED";
  assignee: string | null;
  dueDate: Date | null;
  position: number;
};

type ActionItemsPanelProps = {
  meetingId: string;
  actionItems: ActionItem[];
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

export function ActionItemsPanel({
  meetingId,
  actionItems,
}: ActionItemsPanelProps) {
  const [state, formAction, pending] = useActionState(
    createActionItemAction,
    initialCreateActionItemActionState,
  );

  return (
    <div className="space-y-6">
      <form action={formAction} className="space-y-4" noValidate>
        <input type="hidden" name="meetingId" value={meetingId} />

        <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_220px]">
          <div className="space-y-2">
            <label
              htmlFor="action-item-title"
              className="text-sm font-medium"
            >
              Action item
            </label>
            <Input
              id="action-item-title"
              name="title"
              placeholder="Send revised onboarding proposal"
              maxLength={300}
              aria-invalid={Boolean(state.fieldErrors?.title)}
              aria-describedby={
                state.fieldErrors?.title
                  ? "action-item-title-error"
                  : undefined
              }
              required
            />
            <div id="action-item-title-error">
              <FieldError messages={state.fieldErrors?.title} />
            </div>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="action-item-assignee"
              className="text-sm font-medium"
            >
              Assignee
            </label>
            <Input
              id="action-item-assignee"
              name="assignee"
              placeholder="Optional"
              maxLength={200}
              aria-invalid={Boolean(state.fieldErrors?.assignee)}
              aria-describedby={
                state.fieldErrors?.assignee
                  ? "action-item-assignee-error"
                  : undefined
              }
            />
            <div id="action-item-assignee-error">
              <FieldError messages={state.fieldErrors?.assignee} />
            </div>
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
          {pending ? "Adding…" : "Add action item"}
        </Button>
      </form>

      {actionItems.length > 0 ? (
        <ul className="divide-y divide-border rounded-xl border border-border">
          {actionItems.map((item) => {
            const complete = item.status === "DONE";

            return (
              <li
                key={item.id}
                className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p
                      className={
                        complete
                          ? "text-sm font-medium text-muted line-through"
                          : "text-sm font-medium text-foreground"
                      }
                    >
                      {item.title}
                    </p>

                    <Badge variant={complete ? "success" : "neutral"}>
                      {complete ? "done" : "to do"}
                    </Badge>
                  </div>

                  {item.assignee ? (
                    <p className="mt-1 text-xs text-muted">
                      Assigned to {item.assignee}
                    </p>
                  ) : null}
                </div>

                <div className="flex items-center gap-2">
                  <form action={toggleActionItemAction}>
                    <input
                      type="hidden"
                      name="meetingId"
                      value={meetingId}
                    />
                    <input
                      type="hidden"
                      name="actionItemId"
                      value={item.id}
                    />
                    <Button
                      type="submit"
                      size="sm"
                      variant="secondary"
                    >
                      {complete ? (
                        <RotateCcw aria-hidden="true" />
                      ) : (
                        <Check aria-hidden="true" />
                      )}
                      {complete ? "Reopen" : "Complete"}
                    </Button>
                  </form>

                  <form action={deleteActionItemAction}>
                    <input
                      type="hidden"
                      name="meetingId"
                      value={meetingId}
                    />
                    <input
                      type="hidden"
                      name="actionItemId"
                      value={item.id}
                    />
                    <Button
                      type="submit"
                      size="icon"
                      variant="ghost"
                      aria-label={`Delete action item: ${item.title}`}
                    >
                      <Trash2 aria-hidden="true" />
                    </Button>
                  </form>
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="text-sm text-muted">
          No action items have been added.
        </p>
      )}
    </div>
  );
}
