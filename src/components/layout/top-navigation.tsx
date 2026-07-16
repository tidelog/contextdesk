"use client";

import { Menu, MoreHorizontal, Search } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { LogoMark } from "@/components/layout/logo-mark";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Modal,
  ModalContent,
  ModalDescription,
  ModalHeader,
  ModalTitle,
} from "@/components/ui/modal";

export function TopNavigation() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      <header className="flex h-16 shrink-0 items-center justify-between border-b border-border bg-background/90 px-4 backdrop-blur sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <Button
            aria-label="Open navigation"
            className="lg:hidden"
            size="icon"
            variant="ghost"
            onClick={() => setMobileOpen(true)}
          >
            <Menu />
          </Button>

          <div className="min-w-0">
            <p className="truncate text-sm font-medium">Workspace</p>
            <p className="truncate text-xs text-muted">Personal</p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <Button
            aria-label="Search"
            size="icon"
            variant="ghost"
          >
            <Search />
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button aria-label="More options" size="icon" variant="ghost">
                <MoreHorizontal />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem>Keyboard shortcuts</DropdownMenuItem>
              <DropdownMenuItem>Documentation</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem>Send feedback</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      <Modal open={mobileOpen} onOpenChange={setMobileOpen}>
        <ModalContent className="top-0 left-0 h-full w-[88%] max-w-sm translate-x-0 translate-y-0 rounded-none border-y-0 border-l-0 p-0">
          <ModalHeader className="flex h-16 items-center gap-3 border-b border-border px-5">
            <LogoMark />
            <ModalTitle className="text-sm">ContextDesk</ModalTitle>
            <ModalDescription className="sr-only">
              Mobile navigation
            </ModalDescription>
          </ModalHeader>

          <nav aria-label="Mobile navigation" className="space-y-1 p-3">
            {[
              ["/dashboard", "Dashboard"],
              ["/meetings/new", "New meeting"],
              ["/settings", "Settings"],
            ].map(([href, label]) => (
              <Link
                key={href}
                href={href}
                onClick={() => setMobileOpen(false)}
                className="block rounded-lg px-3 py-2.5 text-sm font-medium text-muted-strong hover:bg-surface-subtle hover:text-foreground"
              >
                {label}
              </Link>
            ))}
          </nav>
        </ModalContent>
      </Modal>
    </>
  );
}
