import { describe, expect, it } from "vitest";

import { requireAuthenticatedUserId } from "@/lib/auth/authorization";
import { ApplicationError } from "@/lib/http/errors";

describe("requireAuthenticatedUserId", () => {
  it("returns the authenticated session user ID", () => {
    expect(
      requireAuthenticatedUserId({
        user: {
          id: "user_123",
        },
      }),
    ).toBe("user_123");
  });

  it("rejects a missing session", () => {
    expect(() => requireAuthenticatedUserId(null)).toThrowError(
      ApplicationError,
    );
  });

  it("rejects a session without a user ID", () => {
    expect(() =>
      requireAuthenticatedUserId({
        user: {
          id: null,
        },
      }),
    ).toThrowError("Authentication is required.");
  });

  it("rejects a blank user ID", () => {
    expect(() =>
      requireAuthenticatedUserId({
        user: {
          id: "   ",
        },
      }),
    ).toThrowError("Authentication is required.");
  });
});
