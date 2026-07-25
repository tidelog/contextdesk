import { z } from "zod";

export const sendMeetingChatMessageSchema = z.object({
  meetingId: z
    .string()
    .trim()
    .min(1, "Meeting identifier is required."),
  content: z
    .string()
    .trim()
    .min(1, "Enter a question about this meeting.")
    .max(4_000, "Chat messages must contain at most 4,000 characters."),
});

export type SendMeetingChatMessageInput = z.infer<
  typeof sendMeetingChatMessageSchema
>;
