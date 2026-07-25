"use client";

import { Check, Copy, Link2, RefreshCw, Unlink } from "lucide-react";
import { useActionState, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  createMeetingShareLinkAction,
  revokeMeetingShareLinkAction,
} from "@/features/meetings/server/sharing-actions";

const initialCreateMeetingShareLinkActionState = {
  status: "idle" as const,
};

type MeetingSharingPanelProps = {
  meetingId: string;
  hasActiveShareLink: boolean;
  activeShareCreatedAt: Date | null;
};

function formatDateTime(value: Date): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(value);
}

export function MeetingSharingPanel({
  meetingId,
  hasActiveShareLink,
  activeShareCreatedAt,
}: MeetingSharingPanelProps) {
  const [copied, setCopied] = useState(false);
  const [state, formAction, pending] = useActionState(
    createMeetingShareLinkAction,
    initialCreateMeetingShareLinkActionState,
  );

  const shareUrl = useMemo(() => {
    if (!state.token || typeof window === "undefined") {
      return null;
    }

    return `${window.location.origin}/share/${state.token}`;
  }, [state.token]);

  async function copyShareUrl(): Promise<void> {
    if (!shareUrl) {
      return;
    }

    await navigator.clipboard.writeText(shareUrl);
    setCopied(true);

    window.setTimeout(() => {
      setCopied(false);
    }, 2_000);
  }

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-border bg-surface-subtle p-4">
        <div className="flex items-start gap-3">
          <Link2
            aria-hidden="true"
            className="mt-0.5 size-4 shrink-0 text-muted"
          />

          <div>
            <p className="text-sm font-medium">
              {hasActiveShareLink
                ? "Public access is enabled"
                : "This meeting is private"}
            </p>

            <p className="mt-1 text-sm leading-6 text-muted">
              {hasActiveShareLink && activeShareCreatedAt
                ? `The active link was created ${formatDateTime(
                    activeShareCreatedAt,
                  )}.`
                : "Create a secure read-only link for people who do not have a ContextDesk account."}
            </p>
          </div>
        </div>
      </div>

      {shareUrl ? (
        <div className="space-y-2">
          <label
            htmlFor="meeting-share-url"
            className="text-sm font-medium"
          >
            New public link
          </label>

          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              id="meeting-share-url"
              type="text"
              value={shareUrl}
              readOnly
              className="h-10 min-w-0 flex-1 rounded-lg border border-border-strong bg-surface px-3 text-sm shadow-sm focus:outline-none"
            />

            <Button
              type="button"
              variant="secondary"
              onClick={copyShareUrl}
            >
              {copied ? (
                <Check aria-hidden="true" />
              ) : (
                <Copy aria-hidden="true" />
              )}
              {copied ? "Copied" : "Copy link"}
            </Button>
          </div>

          <p className="text-xs leading-5 text-muted">
            This raw token is shown only in your current browser state.
            ContextDesk stores only its SHA-256 hash.
          </p>
        </div>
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

      <div className="flex flex-wrap gap-3">
        <form action={formAction}>
          <input type="hidden" name="meetingId" value={meetingId} />

          <Button type="submit" disabled={pending}>
            {hasActiveShareLink ? (
              <RefreshCw aria-hidden="true" />
            ) : (
              <Link2 aria-hidden="true" />
            )}
            {pending
              ? "Creating…"
              : hasActiveShareLink
                ? "Replace public link"
                : "Create public link"}
          </Button>
        </form>

        {hasActiveShareLink ? (
          <form action={revokeMeetingShareLinkAction}>
            <input
              type="hidden"
              name="meetingId"
              value={meetingId}
            />

            <Button type="submit" variant="secondary">
              <Unlink aria-hidden="true" />
              Revoke public link
            </Button>
          </form>
        ) : null}
      </div>
    </div>
  );
}
