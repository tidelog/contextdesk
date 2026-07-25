import { describe, expect, it } from "vitest";

import { generateMockMeetingChatAnswer } from "@/lib/ai/mock-meeting-chat";
import type { MeetingChatContext } from "@/lib/ai/meeting-chat-types";

const context: MeetingChatContext = {
  title: "Pilot launch review",
  rawNotes:
    "The team agreed to launch next Monday. Elias will prepare the customer email.",
  summary:
    "The team reviewed the pilot launch and agreed to launch next Monday.",
  editableContent:
    "The pilot launch is scheduled for next Monday.",
  actionItems: [
    {
      title: "Prepare the customer email",
      description: null,
      status: "TODO",
      assignee: "Elias",
      dueDate: "2026-07-30",
    },
  ],
  decisions: [
    "The team agreed to launch the pilot next Monday.",
  ],
  questions: [
    {
      content: "Who should join the first customer cohort?",
      isResolved: false,
    },
    {
      content: "Which analytics dashboard should be used?",
      isResolved: true,
    },
  ],
};

describe("generateMockMeetingChatAnswer", () => {
  it("returns recorded decisions", () => {
    const result = generateMockMeetingChatAnswer(
      context,
      "What was decided?",
      "meeting_123",
    );

    expect(result.answer).toContain("Recorded decisions");
    expect(result.answer).toContain(
      "launch the pilot next Monday",
    );
  });

  it("returns action-item owners and dates", () => {
    const result = generateMockMeetingChatAnswer(
      context,
      "What are the action items?",
      "meeting_123",
    );

    expect(result.answer).toContain("Prepare the customer email");
    expect(result.answer).toContain("Owner: Elias");
    expect(result.answer).toContain("Due: 2026-07-30");
  });

  it("returns only unresolved questions", () => {
    const result = generateMockMeetingChatAnswer(
      context,
      "What is still open?",
      "meeting_123",
    );

    expect(result.answer).toContain(
      "Who should join the first customer cohort?",
    );
    expect(result.answer).not.toContain(
      "Which analytics dashboard should be used?",
    );
  });

  it("returns deterministic metadata", () => {
    const first = generateMockMeetingChatAnswer(
      context,
      "Summarize the meeting.",
      "meeting_123",
    );
    const second = generateMockMeetingChatAnswer(
      context,
      "Summarize the meeting.",
      "meeting_123",
    );

    expect(second).toEqual(first);
    expect(first.model).toBe("contextdesk-mock-chat-v1");
    expect(first.providerRequestId).toBe(
      "mock-chat-meeting_123",
    );
    expect(first.inputTokens).not.toBeNull();
    expect(first.outputTokens).not.toBeNull();
    expect(first.totalTokens).not.toBeNull();

    if (
      first.inputTokens === null ||
      first.outputTokens === null
    ) {
      throw new Error("Mock token metadata must be present.");
    }

    expect(first.inputTokens).toBeGreaterThan(0);
    expect(first.outputTokens).toBeGreaterThan(0);
    expect(first.totalTokens).toBe(
      first.inputTokens + first.outputTokens,
    );
  });

  it("does not invent missing decisions", () => {
    const result = generateMockMeetingChatAnswer(
      {
        ...context,
        decisions: [],
      },
      "What decisions were made?",
      "meeting_456",
    );

    expect(result.answer).toBe(
      "No decisions have been recorded for this meeting.",
    );
  });
});
