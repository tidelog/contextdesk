import { describe, expect, it } from "vitest";

import { updateProfileSchema } from "@/features/settings/schemas/profile";

describe("updateProfileSchema", () => {
  it("normalizes a display name", () => {
    expect(
      updateProfileSchema.parse({
        name: "  Elias Redouani  ",
      }),
    ).toEqual({
      name: "Elias Redouani",
    });
  });

  it("rejects an empty display name", () => {
    const result = updateProfileSchema.safeParse({
      name: "   ",
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(
        result.error.flatten().fieldErrors.name,
      ).toContain("Display name is required.");
    }
  });

  it("rejects a display name longer than 100 characters", () => {
    expect(
      updateProfileSchema.safeParse({
        name: "a".repeat(101),
      }).success,
    ).toBe(false);
  });
});
