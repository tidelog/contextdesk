import { AlertCircle } from "lucide-react";

import { Button } from "@/components/ui/button";

type ErrorStateProps = {
  title?: string;
  description: string;
  retryLabel?: string;
  onRetry?: () => void;
};

export function ErrorState({
  title = "Something went wrong",
  description,
  retryLabel = "Try again",
  onRetry,
}: ErrorStateProps) {
  return (
    <section
      role="alert"
      className="flex min-h-56 flex-col items-center justify-center rounded-xl border border-red-200 bg-danger-subtle px-6 py-10 text-center"
    >
      <div className="mb-4 flex size-10 items-center justify-center rounded-lg border border-red-200 bg-white">
        <AlertCircle aria-hidden="true" className="size-5 text-danger" />
      </div>

      <h2 className="text-sm font-semibold text-foreground">{title}</h2>
      <p className="mt-2 max-w-md text-sm leading-6 text-muted">
        {description}
      </p>

      {onRetry ? (
        <Button className="mt-5" size="sm" variant="secondary" onClick={onRetry}>
          {retryLabel}
        </Button>
      ) : null}
    </section>
  );
}
