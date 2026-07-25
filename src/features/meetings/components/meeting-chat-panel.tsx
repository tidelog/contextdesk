"use client";

import { Bot, Send, UserRound } from "lucide-react";
import { useActionState, useEffect, useRef } from "react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  sendMeetingChatMessageAction,
} from "@/features/meetings/server/chat-actions";

const initialSendMeetingChatMessageActionState = {
  status: "idle" as const,
};

type ChatMessage = {
  id: string;
  role: "USER" | "ASSISTANT" | "SYSTEM";
  content: string;
  createdAt: Date;
};

type MeetingChatPanelProps = {
  meetingId: string;
  messages: ChatMessage[];
  providerLabel: string;
};

function formatTime(value: Date): string {
  return new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(value);
}

export function MeetingChatPanel({
  meetingId,
  messages,
  providerLabel,
}: MeetingChatPanelProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, formAction, pending] = useActionState(
    sendMeetingChatMessageAction,
    initialSendMeetingChatMessageActionState,
  );

  useEffect(() => {
    if (state.status === "success") {
      formRef.current?.reset();
    }
  }, [state.status]);

  return (
    <div className="space-y-5">
      <p className="text-xs font-medium uppercase tracking-wide text-muted">
        Provider: {providerLabel}
      </p>

      {messages.length > 0 ? (
        <ol
          aria-label="Meeting conversation"
          className="max-h-[32rem] space-y-4 overflow-y-auto pr-1"
        >
          {messages.map((message) => {
            const isUser = message.role === "USER";

            return (
              <li
                key={message.id}
                className={
                  isUser
                    ? "ml-auto max-w-[90%] rounded-xl bg-zinc-900 px-4 py-3 text-white"
                    : "max-w-[90%] rounded-xl border border-border bg-surface-subtle px-4 py-3"
                }
              >
                <div className="mb-2 flex items-center gap-2 text-xs font-medium">
                  {isUser ? (
                    <UserRound aria-hidden="true" className="size-3.5" />
                  ) : (
                    <Bot aria-hidden="true" className="size-3.5" />
                  )}

                  <span>
                    {isUser ? "You" : "ContextDesk"}
                  </span>

                  <span
                    className={
                      isUser ? "text-zinc-300" : "text-muted"
                    }
                  >
                    {formatTime(message.createdAt)}
                  </span>
                </div>

                <p className="whitespace-pre-wrap text-sm leading-6">
                  {message.content}
                </p>
              </li>
            );
          })}
        </ol>
      ) : (
        <div className="rounded-xl border border-dashed border-border-strong px-5 py-8 text-center">
          <Bot
            aria-hidden="true"
            className="mx-auto size-6 text-muted"
          />
          <p className="mt-3 text-sm font-medium">
            Ask about this meeting
          </p>
          <p className="mt-1 text-sm leading-6 text-muted">
            Questions are answered only from the recorded notes,
            summary, decisions, action items, and open questions.
          </p>
        </div>
      )}

      <form
        ref={formRef}
        action={formAction}
        className="space-y-3"
        noValidate
      >
        <input type="hidden" name="meetingId" value={meetingId} />

        <div className="space-y-2">
          <label
            htmlFor="meeting-chat-content"
            className="text-sm font-medium"
          >
            Question
          </label>

          <Textarea
            id="meeting-chat-content"
            name="content"
            className="min-h-24"
            placeholder="What was decided, what remains open, or who owns the next action?"
            maxLength={4_000}
            required
            disabled={pending}
            aria-invalid={Boolean(state.fieldErrors?.content)}
            aria-describedby={
              state.fieldErrors?.content
                ? "meeting-chat-content-error"
                : undefined
            }
          />

          {state.fieldErrors?.content?.[0] ? (
            <p
              id="meeting-chat-content-error"
              role="alert"
              className="text-sm text-danger"
            >
              {state.fieldErrors.content[0]}
            </p>
          ) : null}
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
          <Send aria-hidden="true" />
          {pending ? "Answering…" : "Ask ContextDesk"}
        </Button>
      </form>
    </div>
  );
}
