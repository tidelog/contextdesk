import "server-only";

import type {
  MeetingChatContext,
  MeetingChatGenerationResult,
} from "@/lib/ai/meeting-chat-types";

const stopWords = new Set([
  "about",
  "after",
  "again",
  "also",
  "and",
  "are",
  "been",
  "before",
  "being",
  "can",
  "could",
  "did",
  "does",
  "for",
  "from",
  "have",
  "how",
  "into",
  "meeting",
  "more",
  "should",
  "that",
  "the",
  "their",
  "there",
  "these",
  "they",
  "this",
  "was",
  "what",
  "when",
  "where",
  "which",
  "who",
  "why",
  "will",
  "with",
  "would",
  "your",
]);

function estimateTokens(value: string): number {
  return Math.max(1, Math.ceil(value.length / 4));
}

function normalize(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9\s-]/g, " ");
}

function getQuestionTerms(question: string): string[] {
  return [
    ...new Set(
      normalize(question)
        .split(/\s+/)
        .filter((term) => term.length >= 3 && !stopWords.has(term)),
    ),
  ];
}

function scoreText(value: string, terms: string[]): number {
  const normalized = normalize(value);

  return terms.reduce(
    (score, term) =>
      score + (normalized.includes(term) ? 1 : 0),
    0,
  );
}

function formatList(
  heading: string,
  values: string[],
): string | null {
  if (values.length === 0) {
    return null;
  }

  return [
    `${heading}:`,
    ...values.slice(0, 5).map((value) => `- ${value}`),
  ].join("\n");
}

function createFallbackAnswer(
  context: MeetingChatContext,
): string {
  if (context.summary.trim()) {
    return context.summary.trim();
  }

  if (context.editableContent.trim()) {
    return context.editableContent.trim().slice(0, 1_500);
  }

  if (context.rawNotes.trim()) {
    return context.rawNotes.trim().slice(0, 1_500);
  }

  return "There is not enough recorded meeting context to answer that question.";
}

function createMockAnswer(
  context: MeetingChatContext,
  question: string,
): string {
  const normalizedQuestion = normalize(question);

  if (
    /\b(action|actions|task|tasks|follow up|follow-up|owner|owners)\b/.test(
      normalizedQuestion,
    )
  ) {
    return (
      formatList(
        "Relevant action items",
        context.actionItems.map((item) => {
          const details = [
            item.assignee ? `Owner: ${item.assignee}` : null,
            item.dueDate ? `Due: ${item.dueDate}` : null,
            `Status: ${item.status.toLowerCase().replaceAll("_", " ")}`,
          ].filter(Boolean);

          return `${item.title}${
            details.length > 0 ? ` (${details.join(", ")})` : ""
          }`;
        }),
      ) ??
      "No action items have been recorded for this meeting."
    );
  }

  if (/\b(decision|decisions|decided|agreed)\b/.test(normalizedQuestion)) {
    return (
      formatList(
        "Recorded decisions",
        context.decisions,
      ) ?? "No decisions have been recorded for this meeting."
    );
  }

  if (
    /\b(question|questions|open|unclear|unresolved|blocker|blocking)\b/.test(
      normalizedQuestion,
    )
  ) {
    const unresolved = context.questions
      .filter((questionItem) => !questionItem.isResolved)
      .map((questionItem) => questionItem.content);

    return (
      formatList("Open questions", unresolved) ??
      "No unresolved questions have been recorded for this meeting."
    );
  }

  if (/\b(summary|summarise|summarize|overview|recap)\b/.test(normalizedQuestion)) {
    return createFallbackAnswer(context);
  }

  const terms = getQuestionTerms(question);

  const candidates = [
    context.summary,
    context.editableContent,
    context.rawNotes,
    ...context.decisions,
    ...context.actionItems.flatMap((item) => [
      item.title,
      item.description ?? "",
    ]),
    ...context.questions.map((item) => item.content),
  ]
    .map((value) => value.trim())
    .filter(Boolean)
    .map((value) => ({
      value,
      score: scoreText(value, terms),
    }))
    .filter((candidate) => candidate.score > 0)
    .sort((left, right) => right.score - left.score);

  if (candidates.length > 0) {
    return candidates[0].value.slice(0, 1_500);
  }

  return [
    "I could not find a specific answer in the recorded meeting context.",
    "",
    createFallbackAnswer(context),
  ].join("\n");
}

export function generateMockMeetingChatAnswer(
  context: MeetingChatContext,
  question: string,
  meetingId: string,
): MeetingChatGenerationResult {
  const answer = createMockAnswer(context, question);
  const serializedContext = JSON.stringify(context);
  const inputTokens = estimateTokens(
    `${serializedContext}\n${question}`,
  );
  const outputTokens = estimateTokens(answer);

  return {
    answer,
    model: "contextdesk-mock-chat-v1",
    providerRequestId: `mock-chat-${meetingId}`,
    inputTokens,
    outputTokens,
    totalTokens: inputTokens + outputTokens,
  };
}
