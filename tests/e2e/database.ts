import { Pool } from "pg";

function getDatabaseUrl(): string {
  const configured = process.env.DATABASE_URL?.trim();

  if (!configured) {
    throw new Error("DATABASE_URL is required for end-to-end tests.");
  }

  const url = new URL(configured);

  url.searchParams.delete("schema");

  return url.toString();
}

export async function deleteE2eUser(
  email: string,
): Promise<void> {
  if (!email.startsWith("contextdesk-e2e-")) {
    throw new Error(
      "Refusing to delete a user outside the E2E namespace.",
    );
  }

  const pool = new Pool({
    connectionString: getDatabaseUrl(),
  });

  try {
    await pool.query(
      `
        DELETE FROM "User"
        WHERE email = $1
      `,
      [email],
    );
  } finally {
    await pool.end();
  }
}
