import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { LogoMark } from "@/components/layout/logo-mark";
import { Card, CardContent } from "@/components/ui/card";
import { SignupForm } from "@/features/auth/components/signup-form";

export default async function SignupPage() {
  const session = await auth();

  if (session?.user) {
    redirect("/dashboard");
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-5 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 flex flex-col items-center text-center">
          <LogoMark />
          <h1 className="mt-5 text-2xl font-semibold tracking-tight">
            Create your ContextDesk account
          </h1>
          <p className="mt-2 text-sm leading-6 text-muted">
            Turn meeting notes into structured, editable context.
          </p>
        </div>

        <Card>
          <CardContent className="p-6">
            <SignupForm />
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
