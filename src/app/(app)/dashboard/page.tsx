import { PageShell } from "@/components/layout/page-shell";
import { EmptyState } from "@/components/ui/empty-state";

export default function DashboardPage() {
  return (
    <PageShell
      title="Dashboard"
      description="Review recent meetings and continue unfinished work."
    >
      <EmptyState
        title="No meetings yet"
        description="Created meetings will appear here."
      />
    </PageShell>
  );
}
