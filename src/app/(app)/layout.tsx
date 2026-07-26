import { redirect } from "next/navigation";
import type { ReactNode } from "react";

import { auth } from "@/auth";
import { ApplicationShell } from "@/components/layout/application-shell";
import { listMeetingsForUser } from "@/features/meetings/server/repository";
import { findWorkspaceIdentityForUser } from "@/features/settings/server/repository";

type AppLayoutProps = {
  children: ReactNode;
};

export default async function AppLayout({
  children,
}: AppLayoutProps) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  const [meetings, identity] = await Promise.all([
    listMeetingsForUser(session.user.id),
    findWorkspaceIdentityForUser(session.user.id),
  ]);

  const userName =
    identity?.name?.trim() ||
    identity?.email?.trim() ||
    session.user.name?.trim() ||
    session.user.email?.trim() ||
    "ContextDesk user";

  return (
    <ApplicationShell
      user={{
        name: userName,
        workspaceLabel: "Personal workspace",
      }}
      recentMeetings={meetings.slice(0, 5).map((meeting) => ({
        id: meeting.id,
        title: meeting.title,
      }))}
    >
      {children}
    </ApplicationShell>
  );
}
