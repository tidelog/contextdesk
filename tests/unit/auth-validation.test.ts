import { describe, expect, it } from "vitest";

import {
  loginSchema,
  signupSchema,
} from "@/features/auth/schemas/credentials";

describe("loginSchema", () => {
  it("normalizes a valid email address", () => {
    const result = loginSchema.parse({
      email: "  USER@Example.COM ",
      password: "correct horse battery staple",
    });

    expect(result.email).toBe("user@example.com");
  });

  it("rejects an invalid email address", () => {
    const result = loginSchema.safeParse({
      email: "not-an-email",
      password: "password",
    });

    expect(result.success).toBe(false);
  });
});

describe("signupSchema", () => {
  const validInput = {
    name: "Elias Redouani",
    email: "elias@example.com",
    password: "correct horse battery staple",
    confirmPassword: "correct horse battery staple",
  };

  it("accepts valid registration data", () => {
    expect(signupSchema.safeParse(validInput).success).toBe(true);
  });

  it("rejects passwords shorter than twelve characters", () => {
    const result = signupSchema.safeParse({
      ...validInput,
      password: "short",
      confirmPassword: "short",
    });

    expect(result.success).toBe(false);
  });

  it("rejects mismatched passwords", () => {
    const result = signupSchema.safeParse({
      ...validInput,
      confirmPassword: "a different secure password",
    });

    expect(result.success).toBe(false);
  });
});
