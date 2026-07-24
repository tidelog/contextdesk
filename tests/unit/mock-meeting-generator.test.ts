import { describe, expect, it } from "vitest";

import { generateMockStructuredMeeting } from "@/lib/ai/mock-meeting-generator";

describe("generateMockStructuredMeeting", () => {
  it("generates deterministic structured output", () => {
    const notes = [
      "The team agreed to launch the pilot next Monday.",
      "Elias will prepare the customer email by 2026-07-30.",
      "Who should join the first customer cohort?",
    ].join("\n");

    const first = generateMockStructuredMeeting(
      notes,
      "meeting_123",
    );

    const second = generateMockStructuredMeeting(
      notes,
      "meeting_123",
    );

    expect(second).toEqual(first);
    expect(first.model).toBe("contextdesk-mock-v1");
    expect(first.providerRequestId).toBe("mock-meeting_123");
    expect(first.output.summary).toContain(
      "The team agreed to launch the pilot",
    );
    expect(first.output.decisions).toContain(
      "The team agreed to launch the pilot next Monday.",
    );
    expect(first.output.actionItems).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          owner: "Elias",
          dueDate: "2026-07-30",
        }),
      ]),
    );
    expect(first.output.unresolvedQuestions).toContain(
      "Who should join the first customer cohort?",
    );
  });

  it("returns safe fallback output for minimal notes", () => {
    const result = generateMockStructuredMeeting(
      "?",
      "meeting_456",
    );

    expect(result.output.summary).toBe(
      "The meeting notes were captured for further review.",
    );
    expect(result.output.unresolvedQuestions).toEqual(["?"]);
  });

  it("does not invent owners or dates", () => {
    const result = generateMockStructuredMeeting(
      "Follow up with the customer.",
      "meeting_789",
    );

    expect(result.output.actionItems[0]).toEqual({
      description: "Follow up with the customer.",
      owner: null,
      dueDate: null,
    });
  });

  it("does not classify confirmation tasks as questions", () => {
    const result = generateMockStructuredMeeting(
      [
        "Sarah needs to confirm the onboarding checklist.",
        "Who should join the first customer cohort?",
        "The pricing decision is still unclear.",
      ].join("\\n"),
      "meeting_classification",
    );

    expect(result.output.actionItems).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          description:
            "Sarah needs to confirm the onboarding checklist.",
          owner: "Sarah",
        }),
      ]),
    );

    expect(result.output.unresolvedQuestions).not.toContain(
      "Sarah needs to confirm the onboarding checklist.",
    );

    expect(result.output.unresolvedQuestions).toEqual(
      expect.arrayContaining([
        "Who should join the first customer cohort?",
        "The pricing decision is still unclear.",
      ]),
    );
  });

  it("returns token metadata", () => {
    const result = generateMockStructuredMeeting(
      "The team agreed to continue.",
      "meeting_tokens",
    );

    expect(result.inputTokens).toBeGreaterThan(0);
    expect(result.outputTokens).toBeGreaterThan(0);
    expect(result.totalTokens).toBe(
      result.inputTokens + result.outputTokens,
    );
  });
});
