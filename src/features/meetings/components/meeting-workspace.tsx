import { CalendarDays, Clock3 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { ActionItemsPanel } from "@/features/meetings/components/action-items-panel";
import { DecisionsPanel } from "@/features/meetings/components/decisions-panel";
import { DeleteMeetingForm } from "@/features/meetings/components/delete-meeting-form";
import { EditMeetingForm } from "@/features/meetings/components/edit-meeting-form";
import { GenerateMeetingForm } from "@/features/meetings/components/generate-meeting-form";
import { MeetingDocumentForm } from "@/features/meetings/components/meeting-document-form";
import { MeetingChatPanel } from "@/features/meetings/components/meeting-chat-panel";
import { MeetingSharingPanel } from "@/features/meetings/components/meeting-sharing-panel";
import { QuestionsPanel } from "@/features/meetings/components/questions-panel";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type MeetingWorkspaceProps = {
  meeting: {
    id: string;
    title: string;
    status: "DRAFT" | "PROCESSING" | "READY" | "ARCHIVED";
    occurredAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
    content: {
      rawNotes: string;
      summary: string;
      editableContent: string;
    } | null;
    actionItems: Array<{
      id: string;
      title: string;
      description: string | null;
      status: "TODO" | "IN_PROGRESS" | "DONE" | "CANCELLED";
      assignee: string | null;
      dueDate: Date | null;
      position: number;
    }>;
    decisions: Array<{
      id: string;
      content: string;
      position: number;
    }>;
    questions: Array<{
      id: string;
      content: string;
      isResolved: boolean;
      position: number;
    }>;
    chatMessages: Array<{
      id: string;
      role: "USER" | "ASSISTANT" | "SYSTEM";
      content: string;
      createdAt: Date;
    }>;
    shareLinks: Array<{
      id: string;
      createdAt: Date;
      expiresAt: Date | null;
    }>;
  };
};

function formatDate(value: Date): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(value);
}

function formatDateTime(value: Date): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(value);
}

function getStatusVariant(
  status: MeetingWorkspaceProps["meeting"]["status"],
): "neutral" | "warning" | "success" | "outline" {
  switch (status) {
    case "PROCESSING":
      return "warning";
    case "READY":
      return "success";
    case "ARCHIVED":
      return "outline";
    default:
      return "neutral";
  }
}

export function MeetingWorkspace({
  meeting,
}: MeetingWorkspaceProps) {
  const providerLabel =
    process.env.AI_PROVIDER?.trim().toLowerCase() === "openai"
      ? "OpenAI"
      : "Local deterministic mock";
  const rawNotes = meeting.content?.rawNotes.trim() ?? "";
  const hasStructuredContent =
    Boolean(meeting.content?.summary.trim()) ||
    Boolean(meeting.content?.editableContent.trim()) ||
    meeting.actionItems.length > 0 ||
    meeting.decisions.length > 0 ||
    meeting.questions.length > 0;

  const generationDisabled =
    !rawNotes ||
    hasStructuredContent ||
    meeting.status === "PROCESSING";

  const generationDisabledReason = !rawNotes
    ? "Add source notes before generating."
    : meeting.status === "PROCESSING"
      ? "Generation is already in progress."
      : hasStructuredContent
        ? "This meeting already contains structured content."
        : undefined;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <Badge variant={getStatusVariant(meeting.status)}>
          {meeting.status.toLowerCase()}
        </Badge>

        <span className="inline-flex items-center gap-1.5 text-xs text-muted">
          <Clock3 aria-hidden="true" className="size-3.5" />
          Updated {formatDateTime(meeting.updatedAt)}
        </span>

        {meeting.occurredAt ? (
          <span className="inline-flex items-center gap-1.5 text-xs text-muted">
            <CalendarDays aria-hidden="true" className="size-3.5" />
            Meeting date {formatDate(meeting.occurredAt)}
          </span>
        ) : null}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Meeting details</CardTitle>
          <CardDescription>
            Update the title and source notes for this workspace.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <EditMeetingForm
            meetingId={meeting.id}
            initialTitle={meeting.title}
            initialRawNotes={rawNotes}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>AI generation</CardTitle>
          <CardDescription>
            Create an initial summary, action items, decisions, and open questions from the source notes.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <GenerateMeetingForm
            meetingId={meeting.id}
            disabled={generationDisabled}
            disabledReason={generationDisabledReason}
            providerLabel={providerLabel}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Meeting document</CardTitle>
          <CardDescription>
            Maintain the structured summary and editable meeting record.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <MeetingDocumentForm
            meetingId={meeting.id}
            initialSummary={meeting.content?.summary ?? ""}
            initialEditableContent={
              meeting.content?.editableContent ?? ""
            }
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Public sharing</CardTitle>
          <CardDescription>
            Share a secure read-only version without exposing source notes or private chat.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <MeetingSharingPanel
            meetingId={meeting.id}
            hasActiveShareLink={meeting.shareLinks.length > 0}
            activeShareCreatedAt={
              meeting.shareLinks[0]?.createdAt ?? null
            }
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Ask ContextDesk</CardTitle>
          <CardDescription>
            Ask factual questions using only this meeting’s recorded context.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <MeetingChatPanel
            meetingId={meeting.id}
            messages={meeting.chatMessages}
            providerLabel={providerLabel}
          />
        </CardContent>
      </Card>

      <Card className="border-red-200">
        <CardHeader>
          <CardTitle>Danger zone</CardTitle>
          <CardDescription>
            Permanently delete this meeting and all associated content.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <DeleteMeetingForm
            meetingId={meeting.id}
            meetingTitle={meeting.title}
          />
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Action items</CardTitle>
            <CardDescription>
              Track follow-up work identified during the meeting.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ActionItemsPanel
              meetingId={meeting.id}
              actionItems={meeting.actionItems}
            />
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Decisions</CardTitle>
            <CardDescription>
              Preserve decisions separately from general meeting notes.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <DecisionsPanel
              meetingId={meeting.id}
              decisions={meeting.decisions}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Open questions</CardTitle>
            <CardDescription>
              Track unresolved topics and mark them resolved when answered.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <QuestionsPanel
              meetingId={meeting.id}
              questions={meeting.questions}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
