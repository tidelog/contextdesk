"use client";

import {
  FileText,
  LayoutDashboard,
  Plus,
  Settings,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { LogoMark } from "@/components/layout/logo-mark";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const navigation = [
  {
    href: "/dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
  },
  {
    href: "/meetings/new",
    label: "New meeting",
    icon: Plus,
  },
  {
    href: "/settings",
    label: "Settings",
    icon: Settings,
  },
] as const;

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden h-screen w-64 shrink-0 border-r border-border bg-[#f2f2ef] lg:flex lg:flex-col">
      <div className="flex h-16 items-center gap-3 px-5">
        <LogoMark />
        <span className="text-sm font-semibold tracking-tight">ContextDesk</span>
      </div>

      <div className="px-3">
        <Button asChild className="w-full justify-start">
          <Link href="/meetings/new">
            <Plus />
            New meeting
          </Link>
        </Button>
      </div>

      <nav aria-label="Primary navigation" className="mt-5 px-3">
        <div className="space-y-1">
          {navigation.map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href ||
              (item.href === "/dashboard" && pathname.startsWith("/meetings/"));

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-9 items-center gap-2.5 rounded-lg px-3 text-sm font-medium text-muted-strong transition-colors",
                  "hover:bg-black/[0.04] hover:text-foreground",
                  active && "bg-black/[0.06] text-foreground",
                )}
              >
                <Icon aria-hidden="true" className="size-4" />
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>

      <div className="mt-8 px-5">
        <p className="text-[11px] font-medium tracking-wide text-muted uppercase">
          Recent
        </p>
        <div className="mt-3 flex items-center gap-2 text-sm text-muted">
          <FileText className="size-4" />
          No meetings yet
        </div>
      </div>

      <div className="mt-auto border-t border-border p-3">
        <button
          type="button"
          className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left transition hover:bg-black/[0.04]"
        >
          <div className="flex size-8 items-center justify-center rounded-full border border-border-strong bg-surface text-xs font-semibold">
            ER
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">Elias Redouani</p>
            <p className="truncate text-xs text-muted">Personal workspace</p>
          </div>
        </button>
      </div>
    </aside>
  );
}
