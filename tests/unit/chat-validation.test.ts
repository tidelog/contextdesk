import { describe, expect, it } from "vitest";

import { sendMeetingChatMessageSchema } from "@/features/meetings/schemas/chat";

describe("sendMeetingChatMessageSchema", () => {
  it("normalizes meeting chat input", () => {
    expect(
      sendMeetingChatMessageSchema.parse({
        meetingId: "  meeting_123  ",
        content: "  What was decided?  ",
      }),
    ).toEqual({
      meetingId: "meeting_123",
      content: "What was decided?",
    });
  });

  it("rejects an empty question", () => {
    const result = sendMeetingChatMessageSchema.safeParse({
      meetingId: "meeting_123",
      content: "   ",
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(
        result.error.flatten().fieldErrors.content,
      ).toContain("Enter a question about this meeting.");
    }
  });

  it("rejects messages over the maximum length", () => {
    const result = sendMeetingChatMessageSchema.safeParse({
      meetingId: "meeting_123",
      content: "a".repeat(4_001),
    });

    expect(result.success).toBe(false);
  });
});
