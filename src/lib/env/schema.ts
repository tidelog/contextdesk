import { z } from "zod";

const baseServerEnvironmentSchema = z.object({
  DATABASE_URL: z.string().trim().min(1),
  AUTH_SECRET: z.string().min(32),
  AI_PROVIDER: z.enum(["mock", "openai"]).default("mock"),
  OPENAI_API_KEY: z.string().trim().min(1).optional(),
  OPENAI_MODEL: z.string().trim().min(1).optional(),
});

export const serverEnvironmentSchema =
  baseServerEnvironmentSchema.superRefine((environment, context) => {
    if (environment.AI_PROVIDER !== "openai") {
      return;
    }

    if (!environment.OPENAI_API_KEY) {
      context.addIssue({
        code: "custom",
        path: ["OPENAI_API_KEY"],
        message:
          "OPENAI_API_KEY is required when AI_PROVIDER is openai.",
      });
    }

    if (!environment.OPENAI_MODEL) {
      context.addIssue({
        code: "custom",
        path: ["OPENAI_MODEL"],
        message:
          "OPENAI_MODEL is required when AI_PROVIDER is openai.",
      });
    }
  });

export type ServerEnvironment = z.infer<
  typeof serverEnvironmentSchema
>;
