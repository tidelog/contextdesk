"use client";

import Link from "next/link";
import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  loginAction,
} from "@/features/auth/server/actions";

const initialLoginActionState = {
  status: "idle" as const,
};

type LoginFormProps = {
  redirectTo?: string;
};

export function LoginForm({
  redirectTo = "/dashboard",
}: LoginFormProps) {
  const [state, formAction, pending] = useActionState(
    loginAction,
    initialLoginActionState,
  );

  return (
    <form action={formAction} className="space-y-5" noValidate>
      <input
        type="hidden"
        name="redirectTo"
        value={redirectTo}
      />
      <div className="space-y-2">
        <label htmlFor="email" className="text-sm font-medium">
          Email
        </label>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="password" className="text-sm font-medium">
          Password
        </label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />
      </div>

      {state.message ? (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-danger-subtle px-3 py-2 text-sm text-danger"
        >
          {state.message}
        </div>
      ) : null}

      <Button
        type="submit"
        className="w-full"
        disabled={pending}
      >
        {pending ? "Signing in…" : "Sign in"}
      </Button>

      <p className="text-center text-sm text-muted">
        Do not have an account?{" "}
        <Link
          href="/signup"
          className="font-medium underline"
        >
          Create one
        </Link>
      </p>
    </form>
  );
}
