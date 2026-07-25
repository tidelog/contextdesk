export type MeetingChatContext = {
  title: string;
  rawNotes: string;
  summary: string;
  editableContent: string;
  actionItems: Array<{
    title: string;
    description: string | null;
    status: "TODO" | "IN_PROGRESS" | "DONE" | "CANCELLED";
    assignee: string | null;
    dueDate: string | null;
  }>;
  decisions: string[];
  questions: Array<{
    content: string;
    isResolved: boolean;
  }>;
};

export type MeetingChatGenerationResult = {
  answer: string;
  model: string;
  providerRequestId: string;
  inputTokens: number | null;
  outputTokens: number | null;
  totalTokens: number | null;
};
