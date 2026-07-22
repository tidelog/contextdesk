import { describe, expect, it } from "vitest";

import {
  createDecisionSchema,
  deleteDecisionSchema,
} from "@/features/meetings/schemas/decision";

describe("createDecisionSchema", () => {
  it("normalizes valid input", () => {
    expect(
      createDecisionSchema.parse({
        meetingId: "  meeting_123  ",
        content: "  Launch the onboarding experiment.  ",
      }),
    ).toEqual({
      meetingId: "meeting_123",
      content: "Launch the onboarding experiment.",
    });
  });

  it("rejects empty decision content", () => {
    const result = createDecisionSchema.safeParse({
      meetingId: "meeting_123",
      content: "   ",
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.error.flatten().fieldErrors.content).toContain(
        "Enter a decision.",
      );
    }
  });

  it("rejects content beyond the application limit", () => {
    const result = createDecisionSchema.safeParse({
      meetingId: "meeting_123",
      content: "a".repeat(10_001),
    });

    expect(result.success).toBe(false);
  });
});

describe("deleteDecisionSchema", () => {
  it("normalizes both identifiers", () => {
    expect(
      deleteDecisionSchema.parse({
        meetingId: "  meeting_123  ",
        decisionId: "  decision_123  ",
      }),
    ).toEqual({
      meetingId: "meeting_123",
      decisionId: "decision_123",
    });
  });

  it("requires both identifiers", () => {
    const result = deleteDecisionSchema.safeParse({
      meetingId: "",
      decisionId: "",
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.error.flatten().fieldErrors.meetingId).toBeDefined();
      expect(
        result.error.flatten().fieldErrors.decisionId,
      ).toBeDefined();
    }
  });
});
