import { describe, expect, it } from "vitest";

import {
  hashPassword,
  verifyPassword,
} from "@/features/auth/server/password";

describe("password helpers", () => {
  it("hashes and verifies a password", async () => {
    const password = "correct horse battery staple";
    const passwordHash = await hashPassword(password);

    expect(passwordHash).not.toBe(password);
    await expect(verifyPassword(passwordHash, password)).resolves.toBe(true);
  });

  it("rejects an incorrect password", async () => {
    const passwordHash = await hashPassword(
      "correct horse battery staple",
    );

    await expect(
      verifyPassword(passwordHash, "incorrect password"),
    ).resolves.toBe(false);
  });

  it("returns false for a malformed hash", async () => {
    await expect(
      verifyPassword("not-a-valid-argon2-hash", "password"),
    ).resolves.toBe(false);
  });
});
