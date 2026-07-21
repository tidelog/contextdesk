import { CalendarDays, Clock3 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { DeleteMeetingForm } from "@/features/meetings/components/delete-meeting-form";
import { EditMeetingForm } from "@/features/meetings/components/edit-meeting-form";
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
  const rawNotes = meeting.content?.rawNotes.trim() ?? "";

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

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Summary</CardTitle>
            <CardDescription>
              Structured summary content will appear here.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-6 text-muted">
              {meeting.content?.summary.trim() ||
                "No summary has been created yet."}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Structured document</CardTitle>
            <CardDescription>
              Editable meeting content will appear here.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-6 text-muted">
              {meeting.content?.editableContent.trim() ||
                "No structured document has been created yet."}
            </p>
          </CardContent>
        </Card>
      </div>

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
        <Card>
          <CardHeader>
            <CardTitle>Action items</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted">
              {meeting.actionItems.length > 0
                ? `${meeting.actionItems.length} action item${
                    meeting.actionItems.length === 1 ? "" : "s"
                  }`
                : "No action items yet."}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Decisions</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted">
              {meeting.decisions.length > 0
                ? `${meeting.decisions.length} decision${
                    meeting.decisions.length === 1 ? "" : "s"
                  }`
                : "No decisions yet."}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Open questions</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted">
              {meeting.questions.length > 0
                ? `${meeting.questions.filter((question) => !question.isResolved).length} unresolved`
                : "No questions yet."}
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
