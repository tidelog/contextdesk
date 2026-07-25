import { describe, expect, it } from "vitest";

import {
  createShareToken,
  hashShareToken,
} from "@/lib/security/share-token";

describe("share token utilities", () => {
  it("creates high-entropy URL-safe tokens", () => {
    const first = createShareToken();
    const second = createShareToken();

    expect(first).not.toBe(second);
    expect(first.length).toBeGreaterThanOrEqual(40);
    expect(first).toMatch(/^[A-Za-z0-9_-]+$/);
  });

  it("hashes tokens deterministically without preserving the raw token", () => {
    const token = "example-share-token";
    const hash = hashShareToken(token);

    expect(hash).toHaveLength(64);
    expect(hash).toMatch(/^[a-f0-9]+$/);
    expect(hash).not.toContain(token);
    expect(hashShareToken(token)).toBe(hash);
  });
});
