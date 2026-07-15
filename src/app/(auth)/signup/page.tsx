import { PageShell } from "@/components/layout/page-shell";
import { EmptyState } from "@/components/ui/empty-state";

export default function SignupPage() {
  return (
    <PageShell
      title="Create an account"
      description="Set up your ContextDesk workspace."
    >
      <EmptyState
        title="Registration form"
        description="Account creation will be connected to Auth.js and PostgreSQL in the authentication milestone."
      />
    </PageShell>
  );
}
