"use client";

import { Toaster as SonnerToaster } from "sonner";

export function Toaster() {
  return (
    <SonnerToaster
      position="bottom-right"
      closeButton
      toastOptions={{
        classNames: {
          toast:
            "border border-border bg-surface text-foreground shadow-[var(--shadow-md)]",
          title: "text-sm font-semibold",
          description: "text-sm text-muted",
          actionButton:
            "rounded-md bg-accent px-3 py-1.5 text-xs font-medium text-white",
          cancelButton:
            "rounded-md border border-border bg-surface px-3 py-1.5 text-xs font-medium",
        },
      }}
    />
  );
}
