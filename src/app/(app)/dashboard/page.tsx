import { FileText, Plus } from "lucide-react";
import Link from "next/link";

import { PageShell } from "@/components/layout/page-shell";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { MeetingList } from "@/features/meetings/components/meeting-list";
import { listMeetingsForUser } from "@/features/meetings/server/repository";
import { getAuthenticatedUserId } from "@/lib/auth/session";

export default async function DashboardPage() {
  const authenticatedUserId = await getAuthenticatedUserId();
  const meetings = await listMeetingsForUser(authenticatedUserId);

  return (
    <PageShell
      title="Dashboard"
      description="Review recent meetings and continue unfinished work."
    >
      {meetings.length > 0 ? (
        <div className="space-y-6">
          <div className="flex justify-end">
            <Button asChild>
              <Link href="/meetings/new">
                <Plus aria-hidden="true" />
                New meeting
              </Link>
            </Button>
          </div>

          <MeetingList meetings={meetings} />
        </div>
      ) : (
        <EmptyState
          icon={FileText}
          title="No meetings yet"
          description="Create your first private meeting workspace from rough notes."
        />
      )}
    </PageShell>
  );
}
