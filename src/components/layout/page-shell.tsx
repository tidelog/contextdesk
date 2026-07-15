import type { ReactNode } from "react";

type PageShellProps = {
  title: string;
  description: string;
  children?: ReactNode;
};

export function PageShell({
  title,
  description,
  children,
}: PageShellProps) {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-5xl flex-col px-6 py-16">
      <div className="max-w-2xl">
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-950">
          {title}
        </h1>
        <p className="mt-3 text-base leading-7 text-zinc-600">
          {description}
        </p>
      </div>

      {children ? <div className="mt-10">{children}</div> : null}
    </main>
  );
}
