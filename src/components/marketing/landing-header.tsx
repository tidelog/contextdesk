import Link from "next/link";

import { LogoMark } from "@/components/layout/logo-mark";
import { Button } from "@/components/ui/button";

export function LandingHeader() {
  return (
    <header className="border-b border-border bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-5 sm:px-8">
        <Link
          href="/"
          aria-label="ContextDesk home"
          className="flex items-center gap-2.5"
        >
          <LogoMark />
          <span className="text-sm font-semibold tracking-tight">
            ContextDesk
          </span>
        </Link>

        <nav
          aria-label="Landing page navigation"
          className="flex items-center gap-1"
        >
          <Button asChild variant="ghost" className="hidden sm:inline-flex">
            <Link href="/login">Log in</Link>
          </Button>

          <Button asChild size="sm">
            <Link href="/signup">Get started</Link>
          </Button>
        </nav>
      </div>
    </header>
  );
}
