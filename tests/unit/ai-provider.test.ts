import { afterEach, describe, expect, it } from "vitest";

import { getAiProvider } from "@/lib/ai/provider";

const originalProvider = process.env.AI_PROVIDER;

afterEach(() => {
  if (originalProvider === undefined) {
    delete process.env.AI_PROVIDER;
  } else {
    process.env.AI_PROVIDER = originalProvider;
  }
});

describe("getAiProvider", () => {
  it("defaults to the mock provider", () => {
    delete process.env.AI_PROVIDER;

    expect(getAiProvider()).toBe("mock");
  });

  it("accepts the OpenAI provider", () => {
    process.env.AI_PROVIDER = "openai";

    expect(getAiProvider()).toBe("openai");
  });

  it("rejects unsupported providers", () => {
    process.env.AI_PROVIDER = "unsupported";

    expect(() => getAiProvider()).toThrow(
      "AI_PROVIDER_INVALID",
    );
  });
});
