"use client";

import { Save } from "lucide-react";
import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  updateProfileAction,
} from "@/features/settings/server/actions";

const initialUpdateProfileActionState = {
  status: "idle" as const,
};

type ProfileSettingsFormProps = {
  initialName: string;
  email: string;
};

export function ProfileSettingsForm({
  initialName,
  email,
}: ProfileSettingsFormProps) {
  const [state, formAction, pending] = useActionState(
    updateProfileAction,
    initialUpdateProfileActionState,
  );

  return (
    <form action={formAction} className="space-y-6" noValidate>
      <div className="space-y-2">
        <label
          htmlFor="profile-name"
          className="text-sm font-medium"
        >
          Display name
        </label>

        <Input
          id="profile-name"
          name="name"
          defaultValue={initialName}
          maxLength={100}
          required
          aria-invalid={Boolean(state.fieldErrors?.name)}
          aria-describedby={
            state.fieldErrors?.name
              ? "profile-name-error"
              : "profile-name-help"
          }
        />

        <p
          id="profile-name-help"
          className="text-sm leading-6 text-muted"
        >
          This name appears in your private ContextDesk workspace.
        </p>

        {state.fieldErrors?.name?.[0] ? (
          <p
            id="profile-name-error"
            role="alert"
            className="text-sm text-danger"
          >
            {state.fieldErrors.name[0]}
          </p>
        ) : null}
      </div>

      <div className="space-y-2">
        <label
          htmlFor="profile-email"
          className="text-sm font-medium"
        >
          Email
        </label>

        <Input
          id="profile-email"
          type="email"
          value={email}
          readOnly
          aria-describedby="profile-email-help"
        />

        <p
          id="profile-email-help"
          className="text-sm leading-6 text-muted"
        >
          Email changes are disabled until email verification is
          implemented.
        </p>
      </div>

      {state.message ? (
        <div
          role={state.status === "error" ? "alert" : "status"}
          className={
            state.status === "error"
              ? "rounded-lg border border-red-200 bg-danger-subtle px-3 py-2 text-sm text-danger"
              : "rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800"
          }
        >
          {state.message}
        </div>
      ) : null}

      <div className="flex justify-end">
        <Button type="submit" disabled={pending}>
          <Save aria-hidden="true" />
          {pending ? "Saving…" : "Save profile"}
        </Button>
      </div>
    </form>
  );
}
