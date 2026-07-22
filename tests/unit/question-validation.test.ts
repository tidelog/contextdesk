import { describe, expect, it } from "vitest";

import {
  createQuestionSchema,
  questionMutationSchema,
} from "@/features/meetings/schemas/question";

describe("createQuestionSchema", () => {
  it("normalizes valid input", () => {
    expect(
      createQuestionSchema.parse({
        meetingId: "  meeting_123  ",
        content: "  Who owns the onboarding experiment?  ",
      }),
    ).toEqual({
      meetingId: "meeting_123",
      content: "Who owns the onboarding experiment?",
    });
  });

  it("rejects empty content", () => {
    const result = createQuestionSchema.safeParse({
      meetingId: "meeting_123",
      content: "   ",
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.error.flatten().fieldErrors.content).toContain(
        "Enter a question.",
      );
    }
  });

  it("rejects content beyond the application limit", () => {
    const result = createQuestionSchema.safeParse({
      meetingId: "meeting_123",
      content: "a".repeat(10_001),
    });

    expect(result.success).toBe(false);
  });
});

describe("questionMutationSchema", () => {
  it("normalizes both identifiers", () => {
    expect(
      questionMutationSchema.parse({
        meetingId: "  meeting_123  ",
        questionId: "  question_123  ",
      }),
    ).toEqual({
      meetingId: "meeting_123",
      questionId: "question_123",
    });
  });

  it("requires both identifiers", () => {
    const result = questionMutationSchema.safeParse({
      meetingId: "",
      questionId: "",
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.error.flatten().fieldErrors.meetingId).toBeDefined();
      expect(
        result.error.flatten().fieldErrors.questionId,
      ).toBeDefined();
    }
  });
});
