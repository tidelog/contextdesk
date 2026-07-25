import { notFound } from "next/navigation";

import { PageShell } from "@/components/layout/page-shell";
import { PublicMeetingDocument } from "@/features/meetings/components/public-meeting-document";
import { findPublicMeetingByShareToken } from "@/features/meetings/server/repository";

type SharedMeetingPageProps = {
  params: Promise<{
    token: string;
  }>;
};

export default async function SharedMeetingPage({
  params,
}: SharedMeetingPageProps) {
  const { token } = await params;

  if (!token || token.length > 200) {
    notFound();
  }

  const meeting = await findPublicMeetingByShareToken(token);

  if (!meeting) {
    notFound();
  }

  return (
    <PageShell
      title={meeting.title}
      description="Public read-only meeting record"
    >
      <PublicMeetingDocument meeting={meeting} />
    </PageShell>
  );
}
