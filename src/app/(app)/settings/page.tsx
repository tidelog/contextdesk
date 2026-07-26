import { CalendarDays, FileText, LogOut } from "lucide-react";
import { notFound } from "next/navigation";

import { PageShell } from "@/components/layout/page-shell";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { logoutAction } from "@/features/auth/server/actions";
import { ProfileSettingsForm } from "@/features/settings/components/profile-settings-form";
import { findAccountSettingsForUser } from "@/features/settings/server/repository";
import { getAuthenticatedUserId } from "@/lib/auth/session";

function formatDate(value: Date): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(value);
}

export default async function SettingsPage() {
  const authenticatedUserId = await getAuthenticatedUserId();
  const account = await findAccountSettingsForUser(
    authenticatedUserId,
  );

  if (!account) {
    notFound();
  }

  const displayName =
    account.name?.trim() ||
    account.email?.trim() ||
    "ContextDesk user";

  return (
    <PageShell
      title="Settings"
      description="Manage your account and personal workspace."
    >
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Profile</CardTitle>
            <CardDescription>
              Update the identity shown inside your workspace.
            </CardDescription>
          </CardHeader>

          <CardContent>
            <ProfileSettingsForm
              initialName={displayName}
              email={account.email ?? "No email available"}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Account overview</CardTitle>
            <CardDescription>
              Basic information about this ContextDesk account.
            </CardDescription>
          </CardHeader>

          <CardContent>
            <dl className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-border p-4">
                <dt className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-muted">
                  <CalendarDays
                    aria-hidden="true"
                    className="size-4"
                  />
                  Member since
                </dt>
                <dd className="mt-2 text-sm font-medium">
                  {formatDate(account.createdAt)}
                </dd>
              </div>

              <div className="rounded-xl border border-border p-4">
                <dt className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-muted">
                  <FileText
                    aria-hidden="true"
                    className="size-4"
                  />
                  Meetings
                </dt>
                <dd className="mt-2 text-sm font-medium">
                  {account._count.meetings}
                </dd>
              </div>
            </dl>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Session</CardTitle>
            <CardDescription>
              End your current authenticated session.
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form action={logoutAction}>
              <Button type="submit" variant="secondary">
                <LogOut aria-hidden="true" />
                Sign out
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </PageShell>
  );
}
