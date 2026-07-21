import { PageShell } from "@/components/layout/page-shell";
import { CreateMeetingForm } from "@/features/meetings/components/create-meeting-form";

export default function NewMeetingPage() {
  return (
    <PageShell
      title="New meeting"
      description="Create a private meeting workspace from your rough notes."
    >
      <CreateMeetingForm />
    </PageShell>
  );
}
