import { describe, expect, it } from "vitest";

import { generateMeetingStructureSchema } from "@/features/meetings/schemas/generation";

describe("generateMeetingStructureSchema", () => {
  it("normalizes a meeting identifier", () => {
    expect(
      generateMeetingStructureSchema.parse({
        meetingId: "  meeting_123  ",
      }),
    ).toEqual({
      meetingId: "meeting_123",
    });
  });

  it("rejects an empty meeting identifier", () => {
    const result = generateMeetingStructureSchema.safeParse({
      meetingId: "   ",
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(
        result.error.flatten().fieldErrors.meetingId,
      ).toContain("Meeting identifier is required.");
    }
  });
});
