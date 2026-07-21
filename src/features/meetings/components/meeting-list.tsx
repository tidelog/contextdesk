import { CalendarDays, FileText } from "lucide-react";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

type MeetingListItem = {
  id: string;
  title: string;
  status: "DRAFT" | "PROCESSING" | "READY" | "ARCHIVED";
  occurredAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  content: {
    rawNotes: string;
  } | null;
};

type MeetingListProps = {
  meetings: MeetingListItem[];
};

function formatDate(value: Date): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(value);
}

function getStatusVariant(
  status: MeetingListItem["status"],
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

function getNotesPreview(rawNotes?: string): string {
  const normalized = rawNotes?.replace(/\s+/g, " ").trim();

  if (!normalized) {
    return "No meeting notes available.";
  }

  return normalized.length > 160
    ? `${normalized.slice(0, 157)}...`
    : normalized;
}

export function MeetingList({ meetings }: MeetingListProps) {
  return (
    <div className="space-y-3">
      {meetings.map((meeting) => (
        <Card key={meeting.id}>
          <CardContent className="flex flex-col gap-5 p-5 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="truncate text-base font-semibold tracking-tight">
                  {meeting.title}
                </h2>

                <Badge variant={getStatusVariant(meeting.status)}>
                  {meeting.status.toLowerCase()}
                </Badge>
              </div>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
                {getNotesPreview(meeting.content?.rawNotes)}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted">
                <span className="inline-flex items-center gap-1.5">
                  <FileText className="size-3.5" aria-hidden="true" />
                  Updated {formatDate(meeting.updatedAt)}
                </span>

                {meeting.occurredAt ? (
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarDays className="size-3.5" aria-hidden="true" />
                    Meeting date {formatDate(meeting.occurredAt)}
                  </span>
                ) : null}
              </div>
            </div>

            <Button asChild variant="secondary" size="sm">
              <Link href={`/meetings/${meeting.id}`}>
                Open meeting
              </Link>
            </Button>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
