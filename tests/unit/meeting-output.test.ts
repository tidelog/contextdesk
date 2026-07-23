import { describe, expect, it } from "vitest";

import {
  buildEditableMeetingDocument,
  parseStructuredMeetingOutput,
  structuredMeetingOutputSchema,
} from "@/lib/ai/meeting-output";

const validOutput = {
  summary: "The team agreed on the launch plan.",
  decisions: [
    "Launch the pilot next Monday.",
  ],
  actionItems: [
    {
      description: "Prepare the customer email.",
      owner: "Elias",
      dueDate: "2026-07-27",
    },
    {
      description: "Review the support workflow.",
      owner: null,
      dueDate: null,
    },
  ],
  unresolvedQuestions: [
    "Which customers join the first cohort?",
  ],
};

describe("structuredMeetingOutputSchema", () => {
  it("accepts valid structured meeting output", () => {
    expect(
      structuredMeetingOutputSchema.parse(validOutput),
    ).toEqual(validOutput);
  });

  it("rejects malformed due dates", () => {
    const result = structuredMeetingOutputSchema.safeParse({
      ...validOutput,
      actionItems: [
        {
          description: "Prepare the customer email.",
          owner: "Elias",
          dueDate: "next Monday",
        },
      ],
    });

    expect(result.success).toBe(false);
  });

  it("rejects empty summaries", () => {
    const result = structuredMeetingOutputSchema.safeParse({
      ...validOutput,
      summary: "   ",
    });

    expect(result.success).toBe(false);
  });
});

describe("parseStructuredMeetingOutput", () => {
  it("parses and validates JSON output", () => {
    expect(
      parseStructuredMeetingOutput(
        JSON.stringify(validOutput),
      ),
    ).toEqual(validOutput);
  });

  it("rejects invalid JSON", () => {
    expect(() =>
      parseStructuredMeetingOutput("{invalid"),
    ).toThrow();
  });
});

describe("buildEditableMeetingDocument", () => {
  it("builds an editable markdown document", () => {
    const document = buildEditableMeetingDocument(validOutput);

    expect(document).toContain("# Summary");
    expect(document).toContain("# Decisions");
    expect(document).toContain("# Action items");
    expect(document).toContain("# Open questions");
    expect(document).toContain(
      "Owner: Elias, Due: 2026-07-27",
    );
  });

  it("omits empty optional sections", () => {
    const document = buildEditableMeetingDocument({
      summary: "Summary only.",
      decisions: [],
      actionItems: [],
      unresolvedQuestions: [],
    });

    expect(document).toBe("# Summary\n\nSummary only.");
  });
});
