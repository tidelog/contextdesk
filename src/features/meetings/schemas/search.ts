import { z } from "zod";

export const meetingSearchSchema = z.object({
  query: z
    .string()
    .trim()
    .max(200, "Search terms must contain at most 200 characters.")
    .default(""),
});

export function normalizeMeetingSearchQuery(
  value: string | string[] | undefined,
): string {
  const candidate = Array.isArray(value) ? value[0] : value;

  const parsed = meetingSearchSchema.safeParse({
    query: candidate ?? "",
  });

  return parsed.success ? parsed.data.query : "";
}
