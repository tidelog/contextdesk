import "server-only";

import type { StructuredMeetingOutput } from "@/lib/ai/meeting-output";

type MockMeetingGenerationResult = {
  output: StructuredMeetingOutput;
  model: string;
  providerRequestId: string;
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
};

const decisionPatterns = [
  /\b(?:decided|agreed|approved|confirmed)\b/i,
  /\bwe will\b/i,
];

const actionPatterns = [
  /\b(?:action|todo|task|follow up|follow-up|will|needs to|must)\b/i,
];

const questionPatterns = [
  /\?$/,
  /\b(?:question|unclear|unknown|clarify|whether)\b/i,
];

function splitNotes(rawNotes: string): string[] {
  return rawNotes
    .replace(/\\n/g, "\n")
    .split(/\r?\n|(?<=[.!?])\s+/)
    .map((value) => value.trim())
    .filter(Boolean)
    .slice(0, 100);
}

function cleanListPrefix(value: string): string {
  return value
    .replace(/^[-*•]\s*/, "")
    .replace(/^\d+[.)]\s*/, "")
    .trim();
}

function unique(values: string[], limit: number): string[] {
  return [...new Set(values)].slice(0, limit);
}

function estimateTokens(value: string): number {
  return Math.max(1, Math.ceil(value.length / 4));
}

function createSummary(sentences: string[]): string {
  const selected = sentences
    .filter((sentence) => !questionPatterns.some((pattern) => pattern.test(sentence)))
    .slice(0, 3);

  if (selected.length === 0) {
    return "The meeting notes were captured for further review.";
  }

  return selected.join(" ").slice(0, 2_000);
}

function extractOwner(value: string): string | null {
  const explicitOwner = value.match(
    /\b(?:owner|assigned to|assignee)\s*[:=-]\s*([A-Za-z][A-Za-z .'-]{1,80})/i,
  );

  if (explicitOwner?.[1]) {
    return explicitOwner[1].trim();
  }

  const leadingName = value.match(
    /^([A-Z][A-Za-z'-]{1,30})\s+(?:will|to|needs to|must)\b/,
  );

  return leadingName?.[1] ?? null;
}

function extractDueDate(value: string): string | null {
  const isoDate = value.match(/\b(20\d{2}-\d{2}-\d{2})\b/);

  return isoDate?.[1] ?? null;
}

export function generateMockStructuredMeeting(
  rawNotes: string,
  meetingId: string,
): MockMeetingGenerationResult {
  const sentences = splitNotes(rawNotes);
  const normalized = sentences.map(cleanListPrefix);

  const decisions = unique(
    normalized.filter((sentence) =>
      decisionPatterns.some((pattern) => pattern.test(sentence)),
    ),
    50,
  );

  const actionItems = unique(
    normalized.filter((sentence) =>
      actionPatterns.some((pattern) => pattern.test(sentence)),
    ),
    100,
  ).map((description) => ({
    description,
    owner: extractOwner(description),
    dueDate: extractDueDate(description),
  }));

  const unresolvedQuestions = unique(
    normalized.filter((sentence) =>
      questionPatterns.some((pattern) => pattern.test(sentence)),
    ),
    50,
  );

  const output: StructuredMeetingOutput = {
    summary: createSummary(normalized),
    decisions,
    actionItems,
    unresolvedQuestions,
  };

  const serializedOutput = JSON.stringify(output);
  const inputTokens = estimateTokens(rawNotes);
  const outputTokens = estimateTokens(serializedOutput);

  return {
    output,
    model: "contextdesk-mock-v1",
    providerRequestId: `mock-${meetingId}`,
    inputTokens,
    outputTokens,
    totalTokens: inputTokens + outputTokens,
  };
}
