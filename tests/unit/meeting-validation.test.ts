import { describe, expect, it } from "vitest";

import { createMeetingSchema } from "@/features/meetings/schemas/meeting";

describe("createMeetingSchema", () => {
  it("normalizes valid meeting input", () => {
    const result = createMeetingSchema.parse({
      title: "  Weekly product review  ",
      rawNotes: "  Discussed onboarding and activation.  ",
    });

    expect(result).toEqual({
      title: "Weekly product review",
      rawNotes: "Discussed onboarding and activation.",
    });
  });

  it("rejects an empty title", () => {
    const result = createMeetingSchema.safeParse({
      title: "   ",
      rawNotes: "Valid notes",
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.error.flatten().fieldErrors.title).toContain(
        "Enter a meeting title.",
      );
    }
  });

  it("rejects empty notes", () => {
    const result = createMeetingSchema.safeParse({
      title: "Valid title",
      rawNotes: "   ",
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.error.flatten().fieldErrors.rawNotes).toContain(
        "Add meeting notes.",
      );
    }
  });

  it("rejects titles longer than the database limit", () => {
    const result = createMeetingSchema.safeParse({
      title: "a".repeat(201),
      rawNotes: "Valid notes",
    });

    expect(result.success).toBe(false);
  });

  it("rejects notes longer than the application limit", () => {
    const result = createMeetingSchema.safeParse({
      title: "Valid title",
      rawNotes: "a".repeat(100_001),
    });

    expect(result.success).toBe(false);
  });
});
