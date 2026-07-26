import { describe, expect, it } from "vitest";

import {
  meetingSearchSchema,
  normalizeMeetingSearchQuery,
} from "@/features/meetings/schemas/search";

describe("meeting search", () => {
  it("normalizes whitespace", () => {
    expect(
      meetingSearchSchema.parse({
        query: "  pilot launch  ",
      }),
    ).toEqual({
      query: "pilot launch",
    });
  });

  it("uses the first value when duplicate query parameters exist", () => {
    expect(
      normalizeMeetingSearchQuery([
        "first query",
        "second query",
      ]),
    ).toBe("first query");
  });

  it("returns an empty query for invalid input", () => {
    expect(
      normalizeMeetingSearchQuery("a".repeat(201)),
    ).toBe("");
  });

  it("accepts an omitted query", () => {
    expect(normalizeMeetingSearchQuery(undefined)).toBe("");
  });
});
