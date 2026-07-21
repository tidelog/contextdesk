import { notFound } from "next/navigation";

import { PageShell } from "@/components/layout/page-shell";
import { MeetingWorkspace } from "@/features/meetings/components/meeting-workspace";
import { findMeetingForUser } from "@/features/meetings/server/repository";
import { getAuthenticatedUserId } from "@/lib/auth/session";

type MeetingPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function MeetingPage({
  params,
}: MeetingPageProps) {
  const { id } = await params;
  const authenticatedUserId = await getAuthenticatedUserId();
  const meeting = await findMeetingForUser(
    id,
    authenticatedUserId,
  );

  if (!meeting) {
    notFound();
  }

  return (
    <PageShell
      title={meeting.title}
      description="Review the source notes and structured meeting record."
    >
      <MeetingWorkspace meeting={meeting} />
    </PageShell>
  );
}
