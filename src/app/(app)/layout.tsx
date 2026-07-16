import type { ReactNode } from "react";

import { ApplicationShell } from "@/components/layout/application-shell";

type AppLayoutProps = {
  children: ReactNode;
};

export default function AppLayout({ children }: AppLayoutProps) {
  return <ApplicationShell>{children}</ApplicationShell>;
}
