import type { MeetingChatContext } from "@/lib/ai/meeting-chat-types";

type MeetingChatContextSource = {
  title: string;
  content: {
    rawNotes: string;
    summary: string;
    editableContent: string;
  } | null;
  actionItems: Array<{
    title: string;
    description: string | null;
    status: "TODO" | "IN_PROGRESS" | "DONE" | "CANCELLED";
    assignee: string | null;
    dueDate: Date | null;
  }>;
  decisions: Array<{
    content: string;
  }>;
  questions: Array<{
    content: string;
    isResolved: boolean;
  }>;
};

function formatDueDate(value: Date | null): string | null {
  return value?.toISOString().slice(0, 10) ?? null;
}

export function buildMeetingChatContext(
  meeting: MeetingChatContextSource,
): MeetingChatContext {
  return {
    title: meeting.title,
    rawNotes: meeting.content?.rawNotes ?? "",
    summary: meeting.content?.summary ?? "",
    editableContent: meeting.content?.editableContent ?? "",
    actionItems: meeting.actionItems.map((item) => ({
      title: item.title,
      description: item.description,
      status: item.status,
      assignee: item.assignee,
      dueDate: formatDueDate(item.dueDate),
    })),
    decisions: meeting.decisions.map((decision) => decision.content),
    questions: meeting.questions.map((question) => ({
      content: question.content,
      isResolved: question.isResolved,
    })),
  };
}
