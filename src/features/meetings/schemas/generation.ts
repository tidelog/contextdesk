import { z } from "zod";

export const generateMeetingStructureSchema = z.object({
  meetingId: z
    .string()
    .trim()
    .min(1, "Meeting identifier is required."),
});

export type GenerateMeetingStructureInput = z.infer<
  typeof generateMeetingStructureSchema
>;
