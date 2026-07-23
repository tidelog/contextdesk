import "server-only";

import { createHash } from "node:crypto";

import {
  getOpenAIClient,
  getOpenAIModel,
} from "@/lib/ai/client";
import { generateMockStructuredMeeting } from "@/lib/ai/mock-meeting-generator";
import {
  parseStructuredMeetingOutput,
  structuredMeetingJsonSchema,
  type StructuredMeetingOutput,
} from "@/lib/ai/meeting-output";
import { getAiProvider } from "@/lib/ai/provider";

export type MeetingGenerationResult = {
  output: StructuredMeetingOutput;
  model: string;
  providerRequestId: string;
  inputTokens: number | null;
  outputTokens: number | null;
  totalTokens: number | null;
};

function createSafetyIdentifier(userId: string): string {
  return createHash("sha256")
    .update(userId)
    .digest("hex")
    .slice(0, 64);
}

async function generateWithOpenAI(
  rawNotes: string,
  userId: string,
): Promise<MeetingGenerationResult> {
  const client = getOpenAIClient();
  const model = getOpenAIModel();

  const response = await client.responses.create({
    model,
    store: false,
    safety_identifier: createSafetyIdentifier(userId),
    max_output_tokens: 4_000,
    instructions: [
      "You structure private meeting notes into a factual meeting record.",
      "Use only information contained in the supplied notes.",
      "Do not invent names, owners, dates, decisions, or commitments.",
      "Return null for an action owner or due date when it is not explicit.",
      "Keep the summary concise and preserve uncertainty.",
    ].join(" "),
    input: rawNotes,
    text: {
      format: {
        type: "json_schema",
        name: "structured_meeting",
        description:
          "A structured representation of private meeting notes.",
        strict: true,
        schema: structuredMeetingJsonSchema,
      },
    },
  });

  if (!response.output_text.trim()) {
    throw new Error("OPENAI_EMPTY_OUTPUT");
  }

  return {
    output: parseStructuredMeetingOutput(response.output_text),
    model,
    providerRequestId: response.id,
    inputTokens: response.usage?.input_tokens ?? null,
    outputTokens: response.usage?.output_tokens ?? null,
    totalTokens: response.usage?.total_tokens ?? null,
  };
}

export async function generateStructuredMeeting(
  rawNotes: string,
  userId: string,
  meetingId: string,
): Promise<MeetingGenerationResult> {
  const provider = getAiProvider();

  if (provider === "mock") {
    return generateMockStructuredMeeting(rawNotes, meetingId);
  }

  return generateWithOpenAI(rawNotes, userId);
}
