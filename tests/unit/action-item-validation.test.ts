import { describe, expect, it } from "vitest";

import {
  actionItemMutationSchema,
  createActionItemSchema,
} from "@/features/meetings/schemas/action-item";

describe("createActionItemSchema", () => {
  it("normalizes valid input", () => {
    expect(
      createActionItemSchema.parse({
        meetingId: "  meeting_123  ",
        title: "  Send proposal  ",
        assignee: "  Elias  ",
      }),
    ).toEqual({
      meetingId: "meeting_123",
      title: "Send proposal",
      assignee: "Elias",
    });
  });

  it("allows an empty assignee", () => {
    expect(
      createActionItemSchema.parse({
        meetingId: "meeting_123",
        title: "Send proposal",
        assignee: "",
      }).assignee,
    ).toBe("");
  });

  it("rejects an empty title", () => {
    const result = createActionItemSchema.safeParse({
      meetingId: "meeting_123",
      title: "   ",
      assignee: "",
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.error.flatten().fieldErrors.title).toContain(
        "Enter an action item.",
      );
    }
  });

  it("enforces database field limits", () => {
    const result = createActionItemSchema.safeParse({
      meetingId: "meeting_123",
      title: "a".repeat(301),
      assignee: "a".repeat(201),
    });

    expect(result.success).toBe(false);
  });
});

describe("actionItemMutationSchema", () => {
  it("requires both identifiers", () => {
    const result = actionItemMutationSchema.safeParse({
      meetingId: "",
      actionItemId: "",
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.error.flatten().fieldErrors.meetingId).toBeDefined();
      expect(
        result.error.flatten().fieldErrors.actionItemId,
      ).toBeDefined();
    }
  });
});
