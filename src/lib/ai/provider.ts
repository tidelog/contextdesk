import "server-only";

export type AiProvider = "mock" | "openai";

export function getAiProvider(): AiProvider {
  const configured = process.env.AI_PROVIDER?.trim().toLowerCase();

  if (!configured || configured === "mock") {
    return "mock";
  }

  if (configured === "openai") {
    return "openai";
  }

  throw new Error("AI_PROVIDER_INVALID");
}
