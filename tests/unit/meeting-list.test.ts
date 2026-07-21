import { describe, expect, it } from "vitest";

function getNotesPreview(rawNotes?: string): string {
  const normalized = rawNotes?.replace(/\s+/g, " ").trim();

  if (!normalized) {
    return "No meeting notes available.";
  }

  return normalized.length > 160
    ? `${normalized.slice(0, 157)}...`
    : normalized;
}

describe("meeting list preview behavior", () => {
  it("normalizes whitespace", () => {
    expect(
      getNotesPreview("  Discussed   onboarding\nand activation.  "),
    ).toBe("Discussed onboarding and activation.");
  });

  it("returns a fallback for missing notes", () => {
    expect(getNotesPreview()).toBe("No meeting notes available.");
  });

  it("truncates long notes", () => {
    const preview = getNotesPreview("a".repeat(200));

    expect(preview).toHaveLength(160);
    expect(preview.endsWith("...")).toBe(true);
  });
});
