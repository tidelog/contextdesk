import { z } from "zod";

const identifierSchema = z
  .string()
  .trim()
  .min(1, "Identifier is required.");

export const createActionItemSchema = z.object({
  meetingId: identifierSchema,
  title: z
    .string()
    .trim()
    .min(1, "Enter an action item.")
    .max(300, "Action item must be no more than 300 characters."),
  assignee: z
    .string()
    .trim()
    .max(200, "Assignee must be no more than 200 characters."),
});

export const actionItemMutationSchema = z.object({
  meetingId: identifierSchema,
  actionItemId: identifierSchema,
});

export type CreateActionItemInput = z.infer<
  typeof createActionItemSchema
>;
export type ActionItemMutationInput = z.infer<
  typeof actionItemMutationSchema
>;
