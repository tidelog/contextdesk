import type { ReactNode } from "react";

import { Sidebar } from "@/components/layout/sidebar";
import { TopNavigation } from "@/components/layout/top-navigation";

type ApplicationShellProps = {
  children: ReactNode;
  user: {
    name: string;
    workspaceLabel: string;
  };
  recentMeetings: Array<{
    id: string;
    title: string;
  }>;
};

export function ApplicationShell({
  children,
  user,
  recentMeetings,
}: ApplicationShellProps) {
  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar user={user} recentMeetings={recentMeetings} />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopNavigation />
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  );
}
