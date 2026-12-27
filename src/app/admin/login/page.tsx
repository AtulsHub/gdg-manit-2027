import type { Metadata } from "next";
import { redirect } from "next/navigation";
import {
  isAdminAuthenticated,
  isAdminEnvConfigured,
} from "@/lib/admin-auth";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";

export const metadata: Metadata = {
  title: "Admin Login",
  description: "Sign in to manage workshop readiness and configuration.",
  robots: {
    index: false,
    follow: false,
  },
};

export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  const authenticated = await isAdminAuthenticated();
  if (authenticated) {
    redirect("/admin/dashboard");
  }

  const env = isAdminEnvConfigured();

  return (
    <main
      id="main-content"
      className="relative flex min-h-dvh flex-col items-center justify-center px-4 py-20"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_70%_50%_at_50%_0%,rgba(59,130,246,0.16),transparent_65%)]"
      />
      <div className="relative z-10 w-full">
        <AdminLoginForm
          configured={env.ready}
          missingPassword={!env.passwordConfigured}
          missingSecret={!env.secretConfigured}
        />
      </div>
    </main>
  );
}
