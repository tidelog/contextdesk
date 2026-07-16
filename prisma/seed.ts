import "dotenv/config";

import { randomBytes, createHash } from "node:crypto";

import { PrismaPg } from "@prisma/adapter-pg";
import {
  PrismaClient,
  MeetingStatus,
  ActionItemStatus,
  ChatMessageRole,
  AiGenerationStatus,
  AiGenerationType,
} from "../src/generated/prisma/client";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL is not configured.");
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: databaseUrl }),
});

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

async function main() {
  const shareToken = randomBytes(32).toString("base64url");

  const user = await prisma.user.upsert({
    where: {
      email: "demo@contextdesk.local",
    },
    update: {},
    create: {
      name: "Demo User",
      email: "demo@contextdesk.local",
    },
  });

  await prisma.meeting.deleteMany({
    where: {
      userId: user.id,
    },
  });

  await prisma.meeting.create({
    data: {
      userId: user.id,
      title: "Product onboarding review",
      status: MeetingStatus.READY,

      content: {
        create: {
          rawNotes:
            "Reduce onboarding to three steps. Maya updates flow. Jon validates analytics.",
          summary:
            "The team agreed to simplify onboarding before launch.",
          editableContent:
            "# Product onboarding review\n\nThe onboarding flow will be reduced to three steps.",
        },
      },

      decisions: {
        create: [
          {
            content: "Reduce onboarding to three steps.",
          },
        ],
      },

      questions: {
        create: [
          {
            content:
              "Should existing workspaces receive the new onboarding?",
          },
        ],
      },

      actionItems: {
        create: [
          {
            title: "Update onboarding flow",
            assignee: "Maya",
            status: ActionItemStatus.IN_PROGRESS,
          },
          {
            title: "Verify analytics",
            assignee: "Jon",
            status: ActionItemStatus.TODO,
          },
        ],
      },

      chatMessages: {
        create: [
          {
            userId: user.id,
            role: ChatMessageRole.USER,
            content: "What is still blocking release?",
          },
          {
            userId: user.id,
            role: ChatMessageRole.ASSISTANT,
            content:
              "Analytics validation remains the main dependency.",
          },
        ],
      },

      shareLinks: {
        create: {
          tokenHash: hashToken(shareToken),
        },
      },

      aiGenerations: {
        create: {
          userId: user.id,
          model: "gpt-5-mini",
          type: AiGenerationType.MEETING_STRUCTURE,
          status: AiGenerationStatus.SUCCEEDED,
          latencyMs: 950,
          inputTokens: 120,
          outputTokens: 210,
          totalTokens: 330,
        },
      },
    },
  });

  console.log("Demo user: demo@contextdesk.local");
  console.log("Share token (shown once):", shareToken);
}

main()
  .finally(async () => {
    await prisma.$disconnect();
  });
