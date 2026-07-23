"use client";

import { Check, RotateCcw, Trash2 } from "lucide-react";
import { useActionState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  createQuestionAction,
  deleteQuestionAction,
  toggleQuestionResolvedAction,
} from "@/features/meetings/server/question-actions";

const initialCreateQuestionActionState = {
  status: "idle" as const,
};

type Question = {
  id: string;
  content: string;
  isResolved: boolean;
  position: number;
};

type QuestionsPanelProps = {
  meetingId: string;
  questions: Question[];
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

export function QuestionsPanel({
  meetingId,
  questions,
}: QuestionsPanelProps) {
  const [state, formAction, pending] = useActionState(
    createQuestionAction,
    initialCreateQuestionActionState,
  );

  return (
    <div className="space-y-6">
      <form action={formAction} className="space-y-4" noValidate>
        <input type="hidden" name="meetingId" value={meetingId} />

        <div className="space-y-2">
          <label
            htmlFor="question-content"
            className="text-sm font-medium"
          >
            Open question
          </label>

          <Textarea
            id="question-content"
            name="content"
            className="min-h-28"
            placeholder="What still needs clarification or follow-up?"
            maxLength={10_000}
            aria-invalid={Boolean(state.fieldErrors?.content)}
            aria-describedby={
              state.fieldErrors?.content
                ? "question-content-error"
                : undefined
            }
            required
          />

          <div id="question-content-error">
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
          {pending ? "Adding…" : "Add question"}
        </Button>
      </form>

      {questions.length > 0 ? (
        <ul className="space-y-3">
          {questions.map((question) => (
            <li
              key={question.id}
              className="flex flex-col gap-4 rounded-xl border border-border p-4 sm:flex-row sm:items-start sm:justify-between"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p
                    className={
                      question.isResolved
                        ? "whitespace-pre-wrap text-sm leading-6 text-muted line-through"
                        : "whitespace-pre-wrap text-sm leading-6 text-foreground"
                    }
                  >
                    {question.content}
                  </p>

                  <Badge
                    variant={
                      question.isResolved ? "success" : "warning"
                    }
                  >
                    {question.isResolved ? "resolved" : "open"}
                  </Badge>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <form action={toggleQuestionResolvedAction}>
                  <input
                    type="hidden"
                    name="meetingId"
                    value={meetingId}
                  />
                  <input
                    type="hidden"
                    name="questionId"
                    value={question.id}
                  />

                  <Button
                    type="submit"
                    size="sm"
                    variant="secondary"
                  >
                    {question.isResolved ? (
                      <RotateCcw aria-hidden="true" />
                    ) : (
                      <Check aria-hidden="true" />
                    )}
                    {question.isResolved ? "Reopen" : "Resolve"}
                  </Button>
                </form>

                <form action={deleteQuestionAction}>
                  <input
                    type="hidden"
                    name="meetingId"
                    value={meetingId}
                  />
                  <input
                    type="hidden"
                    name="questionId"
                    value={question.id}
                  />

                  <Button
                    type="submit"
                    size="icon"
                    variant="ghost"
                    aria-label="Delete question"
                  >
                    <Trash2 aria-hidden="true" />
                  </Button>
                </form>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted">
          No unresolved questions have been recorded.
        </p>
      )}
    </div>
  );
}
