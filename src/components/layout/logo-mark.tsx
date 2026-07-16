import { cn } from "@/lib/utils";

type LogoMarkProps = {
  className?: string;
};

export function LogoMark({ className }: LogoMarkProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "flex size-8 items-center justify-center rounded-lg bg-accent text-xs font-semibold text-accent-foreground shadow-sm",
        className,
      )}
    >
      C
    </div>
  );
}
