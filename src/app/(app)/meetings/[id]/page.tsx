import { PageShell } from "@/components/layout/page-shell";
import { EmptyState } from "@/components/ui/empty-state";

type MeetingPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function MeetingPage({ params }: MeetingPageProps) {
  const { id } = await params;

  return (
    <PageShell
      title="Meeting document"
      description={`Meeting reference: ${id}`}
    >
      <EmptyState
        title="Editable meeting workspace"
        description="The structured document, actions, decisions, unresolved questions, and contextual chat will live here."
      />
    </PageShell>
  );
}
