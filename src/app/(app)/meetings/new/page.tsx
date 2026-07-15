import { PageShell } from "@/components/layout/page-shell";
import { EmptyState } from "@/components/ui/empty-state";

export default function NewMeetingPage() {
  return (
    <PageShell
      title="New meeting"
      description="Paste rough notes and turn them into a structured meeting document."
    >
      <EmptyState
        title="Meeting input"
        description="The note editor and AI structuring workflow will be implemented in a later milestone."
      />
    </PageShell>
  );
}
