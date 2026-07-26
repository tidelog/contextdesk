import { describe, expect, it } from "vitest";

type PublicMeetingContent = {
  summary: string;
};

function createPublicMeetingContent(
  summary: string,
): PublicMeetingContent {
  return {
    summary,
  };
}

describe("public meeting content boundary", () => {
  it("contains only the normalized summary", () => {
    const content = createPublicMeetingContent(
      "The team approved the pilot launch.",
    );

    expect(content).toEqual({
      summary: "The team approved the pilot launch.",
    });

    expect("editableContent" in content).toBe(false);
    expect("rawNotes" in content).toBe(false);
  });
});
