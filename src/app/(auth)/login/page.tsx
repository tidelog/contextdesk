import { PageShell } from "@/components/layout/page-shell";
import { EmptyState } from "@/components/ui/empty-state";

export default function LoginPage() {
  return (
    <PageShell
      title="Log in"
      description="Access your private meeting workspace."
    >
      <EmptyState
        title="Authentication form"
        description="The Auth.js login flow will be implemented in the authentication milestone."
      />
    </PageShell>
  );
}
