import "server-only";

import OpenAI from "openai";

let client: OpenAI | undefined;

export function getOpenAIClient(): OpenAI {
  const apiKey = process.env.OPENAI_API_KEY?.trim();

  if (!apiKey) {
    throw new Error("OPENAI_API_KEY_NOT_CONFIGURED");
  }

  client ??= new OpenAI({
    apiKey,
  });

  return client;
}

export function getOpenAIModel(): string {
  const model = process.env.OPENAI_MODEL?.trim();

  if (!model) {
    throw new Error("OPENAI_MODEL_NOT_CONFIGURED");
  }

  return model;
}
