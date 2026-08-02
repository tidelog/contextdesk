import { describe, expect, it } from "vitest";

import { serverEnvironmentSchema } from "@/lib/env/schema";

const validBaseEnvironment = {
  DATABASE_URL:
    "postgresql://contextdesk:contextdesk@localhost:5432/contextdesk",
  AUTH_SECRET:
    "contextdesk-test-auth-secret-with-more-than-thirty-two-characters",
};

describe("server environment validation", () => {
  it("defaults to the mock AI provider", () => {
    const result = serverEnvironmentSchema.parse(
      validBaseEnvironment,
    );

    expect(result.AI_PROVIDER).toBe("mock");
  });

  it("allows mock mode without OpenAI credentials", () => {
    const result = serverEnvironmentSchema.safeParse({
      ...validBaseEnvironment,
      AI_PROVIDER: "mock",
    });

    expect(result.success).toBe(true);
  });

  it("requires an API key and model in OpenAI mode", () => {
    const result = serverEnvironmentSchema.safeParse({
      ...validBaseEnvironment,
      AI_PROVIDER: "openai",
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      const fields = result.error.flatten().fieldErrors;

      expect(fields.OPENAI_API_KEY).toBeDefined();
      expect(fields.OPENAI_MODEL).toBeDefined();
    }
  });

  it("accepts a complete OpenAI configuration", () => {
    const result = serverEnvironmentSchema.safeParse({
      ...validBaseEnvironment,
      AI_PROVIDER: "openai",
      OPENAI_API_KEY: "test-openai-key",
      OPENAI_MODEL: "test-model",
    });

    expect(result.success).toBe(true);
  });
});
