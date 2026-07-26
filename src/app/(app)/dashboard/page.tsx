import { FileSearch, FileText, Plus } from "lucide-react";
import Link from "next/link";

import { PageShell } from "@/components/layout/page-shell";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { MeetingList } from "@/features/meetings/components/meeting-list";
import { normalizeMeetingSearchQuery } from "@/features/meetings/schemas/search";
import { listMeetingsForUser } from "@/features/meetings/server/repository";
import { getAuthenticatedUserId } from "@/lib/auth/session";

type DashboardPageProps = {
  searchParams: Promise<{
    q?: string | string[];
  }>;
};

export default async function DashboardPage({
  searchParams,
}: DashboardPageProps) {
  const authenticatedUserId = await getAuthenticatedUserId();
  const resolvedSearchParams = await searchParams;
  const searchQuery = normalizeMeetingSearchQuery(
    resolvedSearchParams.q,
  );

  const meetings = await listMeetingsForUser(
    authenticatedUserId,
    searchQuery,
  );

  return (
    <PageShell
      title={searchQuery ? "Search results" : "Dashboard"}
      description={
        searchQuery
          ? `Meetings matching “${searchQuery}”.`
          : "Review recent meetings and continue unfinished work."
      }
    >
      {meetings.length > 0 ? (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {searchQuery ? (
              <Button asChild variant="secondary">
                <Link href="/dashboard">Clear search</Link>
              </Button>
            ) : (
              <div />
            )}

            <Button asChild>
              <Link href="/meetings/new">
                <Plus aria-hidden="true" />
                New meeting
              </Link>
            </Button>
          </div>

          <MeetingList meetings={meetings} />
        </div>
      ) : searchQuery ? (
        <div className="space-y-6">
          <div>
            <Button asChild variant="secondary">
              <Link href="/dashboard">Clear search</Link>
            </Button>
          </div>

          <EmptyState
            icon={FileSearch}
            title="No matching meetings"
            description={`No meeting title or source notes matched “${searchQuery}”.`}
          />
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
