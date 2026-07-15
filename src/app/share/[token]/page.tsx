import { PageShell } from "@/components/layout/page-shell";
import { EmptyState } from "@/components/ui/empty-state";

type SharedMeetingPageProps = {
  params: Promise<{
    token: string;
  }>;
};

export default async function SharedMeetingPage({
  params,
}: SharedMeetingPageProps) {
  const { token } = await params;

  return (
    <PageShell
      title="Shared meeting"
      description={`Read-only share reference: ${token}`}
    >
      <EmptyState
        title="Public read-only document"
        description="Only explicitly shared meeting content will be rendered on this route."
      />
    </PageShell>
  );
}
