import { z } from "zod";

const nonEmptyTextSchema = z.string().trim().min(1);

export const actionItemSchema = z.object({
  description: nonEmptyTextSchema,
  owner: z.string().trim().min(1).nullable(),
  dueDate: z.string().date().nullable(),
});

export const structuredMeetingOutputSchema = z.object({
  summary: nonEmptyTextSchema,
  decisions: z.array(nonEmptyTextSchema).max(50),
  actionItems: z.array(actionItemSchema).max(100),
  unresolvedQuestions: z.array(nonEmptyTextSchema).max(50),
});

export type StructuredMeetingOutput = z.infer<
  typeof structuredMeetingOutputSchema
>;

export const structuredMeetingJsonSchema = {
  type: "object",
  additionalProperties: false,
  required: [
    "summary",
    "decisions",
    "actionItems",
    "unresolvedQuestions",
  ],
  properties: {
    summary: {
      type: "string",
      minLength: 1,
      description:
        "A concise factual summary based only on the supplied meeting notes.",
    },
    decisions: {
      type: "array",
      maxItems: 50,
      items: {
        type: "string",
        minLength: 1,
      },
    },
    actionItems: {
      type: "array",
      maxItems: 100,
      items: {
        type: "object",
        additionalProperties: false,
        required: ["description", "owner", "dueDate"],
        properties: {
          description: {
            type: "string",
            minLength: 1,
          },
          owner: {
            type: ["string", "null"],
          },
          dueDate: {
            type: ["string", "null"],
            description:
              "An ISO date in YYYY-MM-DD format when explicitly stated, otherwise null.",
          },
        },
      },
    },
    unresolvedQuestions: {
      type: "array",
      maxItems: 50,
      items: {
        type: "string",
        minLength: 1,
      },
    },
  },
} as const;

export function parseStructuredMeetingOutput(
  value: string,
): StructuredMeetingOutput {
  const parsedJson: unknown = JSON.parse(value);

  return structuredMeetingOutputSchema.parse(parsedJson);
}

export function buildEditableMeetingDocument(
  output: StructuredMeetingOutput,
): string {
  const sections: string[] = [
    "# Summary",
    "",
    output.summary,
  ];

  if (output.decisions.length > 0) {
    sections.push(
      "",
      "# Decisions",
      "",
      ...output.decisions.map(
        (decision) => `- ${decision}`,
      ),
    );
  }

  if (output.actionItems.length > 0) {
    sections.push(
      "",
      "# Action items",
      "",
      ...output.actionItems.map((item) => {
        const details = [
          item.owner ? `Owner: ${item.owner}` : null,
          item.dueDate ? `Due: ${item.dueDate}` : null,
        ].filter(Boolean);

        return details.length > 0
          ? `- ${item.description} (${details.join(", ")})`
          : `- ${item.description}`;
      }),
    );
  }

  if (output.unresolvedQuestions.length > 0) {
    sections.push(
      "",
      "# Open questions",
      "",
      ...output.unresolvedQuestions.map(
        (question) => `- ${question}`,
      ),
    );
  }

  return sections.join("\n").trim();
}
