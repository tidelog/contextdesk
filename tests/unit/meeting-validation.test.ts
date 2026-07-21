import { describe, expect, it } from "vitest";

import {
  createMeetingSchema,
  deleteMeetingSchema,
  updateMeetingDocumentSchema,
  updateMeetingSchema,
} from "@/features/meetings/schemas/meeting";

describe("createMeetingSchema", () => {
  it("normalizes valid meeting input", () => {
    const result = createMeetingSchema.parse({
      title: "  Weekly product review  ",
      rawNotes: "  Discussed onboarding and activation.  ",
    });

    expect(result).toEqual({
      title: "Weekly product review",
      rawNotes: "Discussed onboarding and activation.",
    });
  });

  it("rejects an empty title", () => {
    const result = createMeetingSchema.safeParse({
      title: "   ",
      rawNotes: "Valid notes",
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.error.flatten().fieldErrors.title).toContain(
        "Enter a meeting title.",
      );
    }
  });

  it("rejects empty notes", () => {
    const result = createMeetingSchema.safeParse({
      title: "Valid title",
      rawNotes: "   ",
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.error.flatten().fieldErrors.rawNotes).toContain(
        "Add meeting notes.",
      );
    }
  });

  it("rejects titles longer than the database limit", () => {
    const result = createMeetingSchema.safeParse({
      title: "a".repeat(201),
      rawNotes: "Valid notes",
    });

    expect(result.success).toBe(false);
  });

  it("rejects notes longer than the application limit", () => {
    const result = createMeetingSchema.safeParse({
      title: "Valid title",
      rawNotes: "a".repeat(100_001),
    });

    expect(result.success).toBe(false);
  });
});

describe("updateMeetingSchema", () => {
  it("normalizes valid update input", () => {
    const result = updateMeetingSchema.parse({
      meetingId: "  meeting_123  ",
      title: "  Updated title  ",
      rawNotes: "  Updated notes  ",
    });

    expect(result).toEqual({
      meetingId: "meeting_123",
      title: "Updated title",
      rawNotes: "Updated notes",
    });
  });

  it("rejects a missing meeting identifier", () => {
    const result = updateMeetingSchema.safeParse({
      meetingId: "   ",
      title: "Valid title",
      rawNotes: "Valid notes",
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.error.flatten().fieldErrors.meetingId).toContain(
        "Meeting identifier is required.",
      );
    }
  });

  it("applies the same title and notes limits as creation", () => {
    const result = updateMeetingSchema.safeParse({
      meetingId: "meeting_123",
      title: "a".repeat(201),
      rawNotes: "a".repeat(100_001),
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.error.flatten().fieldErrors.title).toBeDefined();
      expect(result.error.flatten().fieldErrors.rawNotes).toBeDefined();
    }
  });
});

describe("deleteMeetingSchema", () => {
  it("normalizes a valid meeting identifier", () => {
    expect(
      deleteMeetingSchema.parse({
        meetingId: "  meeting_123  ",
      }),
    ).toEqual({
      meetingId: "meeting_123",
    });
  });

  it("rejects an empty meeting identifier", () => {
    const result = deleteMeetingSchema.safeParse({
      meetingId: "   ",
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.error.flatten().fieldErrors.meetingId).toContain(
        "Meeting identifier is required.",
      );
    }
  });
});

describe("updateMeetingDocumentSchema", () => {
  it("normalizes valid document input", () => {
    expect(
      updateMeetingDocumentSchema.parse({
        meetingId: "  meeting_123  ",
        summary: "  Concise summary  ",
        editableContent: "  Complete meeting document  ",
      }),
    ).toEqual({
      meetingId: "meeting_123",
      summary: "Concise summary",
      editableContent: "Complete meeting document",
    });
  });

  it("allows empty document fields", () => {
    expect(
      updateMeetingDocumentSchema.parse({
        meetingId: "meeting_123",
        summary: "",
        editableContent: "",
      }),
    ).toEqual({
      meetingId: "meeting_123",
      summary: "",
      editableContent: "",
    });
  });

  it("rejects content beyond application limits", () => {
    const result = updateMeetingDocumentSchema.safeParse({
      meetingId: "meeting_123",
      summary: "a".repeat(20_001),
      editableContent: "a".repeat(100_001),
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.error.flatten().fieldErrors.summary).toBeDefined();
      expect(
        result.error.flatten().fieldErrors.editableContent,
      ).toBeDefined();
    }
  });
});
