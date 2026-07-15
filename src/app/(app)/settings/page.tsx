import { PageShell } from "@/components/layout/page-shell";
import { EmptyState } from "@/components/ui/empty-state";

export default function SettingsPage() {
  return (
    <PageShell
      title="Settings"
      description="Manage account preferences and workspace configuration."
    >
      <EmptyState
        title="Account settings"
        description="Settings controls will be added when their underlying services are implemented."
      />
    </PageShell>
  );
}
