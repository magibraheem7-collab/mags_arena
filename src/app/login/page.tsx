import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import AuthShell from "@/components/auth/AuthShell";
import AuthForm from "@/components/auth/AuthForm";
import { auth } from "@/lib/auth";

export const metadata: Metadata = { title: "Login" };

export default async function LoginPage() {
  const session = await auth();
  if (session) redirect("/dashboard");

  const googleEnabled = Boolean(
    process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
  );

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to manage your bookings"
    >
      <Suspense>
        <AuthForm mode="login" googleEnabled={googleEnabled} />
      </Suspense>
    </AuthShell>
  );
}
