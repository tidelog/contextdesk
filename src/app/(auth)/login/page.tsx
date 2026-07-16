import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { LogoMark } from "@/components/layout/logo-mark";
import { Card, CardContent } from "@/components/ui/card";
import { LoginForm } from "@/features/auth/components/login-form";

type LoginPageProps = {
  searchParams: Promise<{
    redirectTo?: string | string[];
  }>;
};

function getRequestedPath(
  value: string | string[] | undefined,
): string {
  if (typeof value !== "string") {
    return "/dashboard";
  }

  const path = value.trim();

  if (
    !path.startsWith("/") ||
    path.startsWith("//") ||
    path.includes("\\")
  ) {
    return "/dashboard";
  }

  return path;
}

export default async function LoginPage({
  searchParams,
}: LoginPageProps) {
  const [session, params] = await Promise.all([
    auth(),
    searchParams,
  ]);

  const redirectTo = getRequestedPath(params.redirectTo);

  if (session?.user) {
    redirect("/dashboard");
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-5 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 flex flex-col items-center text-center">
          <LogoMark />
          <h1 className="mt-5 text-2xl font-semibold">
            Welcome back
          </h1>
          <p className="mt-2 text-sm text-muted">
            Sign in to continue to ContextDesk.
          </p>
        </div>

        <Card>
          <CardContent className="p-6">
            <LoginForm redirectTo={redirectTo} />
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
