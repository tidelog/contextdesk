import { describe, expect, it } from "vitest";

import { meetingShareMutationSchema } from "@/features/meetings/schemas/sharing";

describe("meetingShareMutationSchema", () => {
  it("normalizes a meeting identifier", () => {
    expect(
      meetingShareMutationSchema.parse({
        meetingId: "  meeting_123  ",
      }),
    ).toEqual({
      meetingId: "meeting_123",
    });
  });

  it("rejects an empty meeting identifier", () => {
    const result = meetingShareMutationSchema.safeParse({
      meetingId: "   ",
    });

    expect(result.success).toBe(false);
  });
});
