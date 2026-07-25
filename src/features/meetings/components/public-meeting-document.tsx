import { CalendarDays, CheckCircle2, Circle, Clock3 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type PublicMeetingDocumentProps = {
  meeting: {
    id: string;
    title: string;
    occurredAt: Date | null;
    updatedAt: Date;
    content: {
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

function formatStatus(value: string): string {
  return value.toLowerCase().replaceAll("_", " ");
}

export function PublicMeetingDocument({
  meeting,
}: PublicMeetingDocumentProps) {
  const summary = meeting.content?.summary.trim() ?? "";
  const document =
    meeting.content?.editableContent.trim() ?? "";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <Badge variant="outline">read only</Badge>

        <span className="inline-flex items-center gap-1.5 text-xs text-muted">
          <Clock3 aria-hidden="true" className="size-3.5" />
          Updated {formatDateTime(meeting.updatedAt)}
        </span>

        {meeting.occurredAt ? (
          <span className="inline-flex items-center gap-1.5 text-xs text-muted">
            <CalendarDays
              aria-hidden="true"
              className="size-3.5"
            />
            Meeting date {formatDate(meeting.occurredAt)}
          </span>
        ) : null}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Summary</CardTitle>
          <CardDescription>
            Shared meeting overview
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="whitespace-pre-wrap text-sm leading-7">
            {summary || "No summary has been shared."}
          </p>
        </CardContent>
      </Card>

      {document ? (
        <Card>
          <CardHeader>
            <CardTitle>Meeting document</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="whitespace-pre-wrap text-sm leading-7">
              {document}
            </div>
          </CardContent>
        </Card>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Decisions</CardTitle>
          </CardHeader>
          <CardContent>
            {meeting.decisions.length > 0 ? (
              <ul className="space-y-3">
                {meeting.decisions.map((decision) => (
                  <li
                    key={decision.id}
                    className="rounded-lg border border-border p-3 text-sm leading-6"
                  >
                    {decision.content}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted">
                No decisions were shared.
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Open questions</CardTitle>
          </CardHeader>
          <CardContent>
            {meeting.questions.length > 0 ? (
              <ul className="space-y-3">
                {meeting.questions.map((question) => (
                  <li
                    key={question.id}
                    className="flex items-start gap-3 rounded-lg border border-border p-3"
                  >
                    {question.isResolved ? (
                      <CheckCircle2
                        aria-hidden="true"
                        className="mt-0.5 size-4 shrink-0 text-emerald-700"
                      />
                    ) : (
                      <Circle
                        aria-hidden="true"
                        className="mt-0.5 size-4 shrink-0 text-muted"
                      />
                    )}

                    <div>
                      <p className="text-sm leading-6">
                        {question.content}
                      </p>
                      <p className="mt-1 text-xs text-muted">
                        {question.isResolved
                          ? "Resolved"
                          : "Unresolved"}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted">
                No questions were shared.
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Action items</CardTitle>
        </CardHeader>
        <CardContent>
          {meeting.actionItems.length > 0 ? (
            <ul className="space-y-3">
              {meeting.actionItems.map((item) => (
                <li
                  key={item.id}
                  className="rounded-lg border border-border p-4"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-medium">
                      {item.title}
                    </p>
                    <Badge
                      variant={
                        item.status === "DONE"
                          ? "success"
                          : "neutral"
                      }
                    >
                      {formatStatus(item.status)}
                    </Badge>
                  </div>

                  {item.description ? (
                    <p className="mt-2 text-sm leading-6 text-muted-strong">
                      {item.description}
                    </p>
                  ) : null}

                  <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
                    {item.assignee ? (
                      <span>Owner: {item.assignee}</span>
                    ) : null}
                    {item.dueDate ? (
                      <span>
                        Due: {formatDate(item.dueDate)}
                      </span>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted">
              No action items were shared.
            </p>
          )}
        </CardContent>
      </Card>

      <p className="text-center text-xs leading-5 text-muted">
        This read-only page excludes private source notes, chat history,
        account data, and AI-generation metadata.
      </p>
    </div>
  );
}
