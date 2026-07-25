import { describe, expect, it } from "vitest";

import { buildMeetingChatContext } from "@/lib/ai/meeting-chat-context";

describe("buildMeetingChatContext", () => {
  it("maps persisted meeting data into AI-safe context", () => {
    const context = buildMeetingChatContext({
      title: "Pilot review",
      content: {
        rawNotes: "Source notes",
        summary: "Meeting summary",
        editableContent: "Editable record",
      },
      actionItems: [
        {
          title: "Prepare launch email",
          description: "Draft the customer announcement.",
          status: "IN_PROGRESS",
          assignee: "Elias",
          dueDate: new Date("2026-07-30T12:00:00.000Z"),
        },
      ],
      decisions: [
        {
          content: "Launch the pilot next Monday.",
        },
      ],
      questions: [
        {
          content: "Who joins the first cohort?",
          isResolved: false,
        },
      ],
    });

    expect(context).toEqual({
      title: "Pilot review",
      rawNotes: "Source notes",
      summary: "Meeting summary",
      editableContent: "Editable record",
      actionItems: [
        {
          title: "Prepare launch email",
          description: "Draft the customer announcement.",
          status: "IN_PROGRESS",
          assignee: "Elias",
          dueDate: "2026-07-30",
        },
      ],
      decisions: [
        "Launch the pilot next Monday.",
      ],
      questions: [
        {
          content: "Who joins the first cohort?",
          isResolved: false,
        },
      ],
    });
  });

  it("handles a meeting without structured content", () => {
    const context = buildMeetingChatContext({
      title: "Empty meeting",
      content: null,
      actionItems: [],
      decisions: [],
      questions: [],
    });

    expect(context.rawNotes).toBe("");
    expect(context.summary).toBe("");
    expect(context.editableContent).toBe("");
  });
});
