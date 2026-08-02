import { NextResponse } from "next/server";

import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

const HEALTH_CHECK_TIMEOUT_MS = 4_000;

async function verifyDatabaseConnection(): Promise<void> {
  await Promise.race([
    db.$queryRaw`SELECT 1`,
    new Promise<never>((_, reject) => {
      const timeout = setTimeout(() => {
        reject(new Error("DATABASE_HEALTH_CHECK_TIMEOUT"));
      }, HEALTH_CHECK_TIMEOUT_MS);

      timeout.unref?.();
    }),
  ]);
}

export async function GET(): Promise<NextResponse> {
  try {
    await verifyDatabaseConnection();

    return NextResponse.json(
      {
        status: "ok",
        database: "reachable",
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  } catch {
    return NextResponse.json(
      {
        status: "unavailable",
        database: "unreachable",
      },
      {
        status: 503,
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  }
}
