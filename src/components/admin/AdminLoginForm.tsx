"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Lock, ShieldCheck } from "lucide-react";
import Link from "next/link";

export function AdminLoginForm({
  configured,
  missingPassword = false,
  missingSecret = false,
}: {
  configured: boolean;
  missingPassword?: boolean;
  missingSecret?: boolean;
}) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!configured || pending) return;
    setError(null);
    setPending(true);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
      };

      if (!res.ok || !data.ok) {
        setError(data.error ?? "Incorrect password. Please try again.");
        setPending(false);
        return;
      }

      router.push("/admin/dashboard");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setPending(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-md">
      <div className="glass-surface rounded-2xl p-8 sm:p-10">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-cyan-400/30 bg-cyan-500/10 text-cyan-300">
          <ShieldCheck className="h-6 w-6" aria-hidden="true" />
        </div>

        <h1 className="mt-5 text-center font-display text-2xl font-semibold tracking-tight text-slate-50 sm:text-3xl">
          Admin Login
        </h1>
        <p className="mt-2 text-center text-sm text-slate-300">
          Enter the single organizer password to access the workshop dashboard.
        </p>

        {!configured ? (
          <div
            role="alert"
            className="mt-6 rounded-xl border border-amber-400/40 bg-amber-500/10 p-3.5 text-sm text-amber-200"
          >
            Missing server environment variables:{" "}
            {missingPassword ? (
              <code className="font-mono text-xs">ADMIN_PASSWORD</code>
            ) : null}
            {missingPassword && missingSecret ? " and " : null}
            {missingSecret ? (
              <code className="font-mono text-xs">SESSION_SECRET</code>
            ) : null}
            . Add them to <code className="font-mono text-xs">.env.local</code>{" "}
            and restart the server.
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="mt-7 space-y-5">
          <div>
            <label
              htmlFor="admin-password"
              className="block font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-slate-300"
            >
              Password
            </label>
            <div className="relative mt-2">
              <Lock
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
              />
              <input
                id="admin-password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                autoFocus
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={!configured || pending}
                placeholder="Enter admin password"
                className="h-12 w-full rounded-xl border border-slate-700/80 bg-slate-950/80 pr-12 pl-10 text-sm text-slate-100 placeholder:text-slate-500 transition focus:border-cyan-400/70 focus:outline-none focus:ring-2 focus:ring-cyan-400/25 disabled:opacity-50"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute top-1/2 right-1.5 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition hover:text-slate-200"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {error ? (
            <p
              role="alert"
              className="rounded-xl border border-rose-400/35 bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-200"
            >
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={!configured || pending}
            className="inline-flex h-12 w-full items-center justify-center rounded-full bg-[#f5f7fb] text-sm font-semibold text-[#02040a] transition hover:bg-white hover:shadow-[0_0_28px_-6px_rgba(96,165,250,0.6)] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {pending ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <div className="mt-6 text-center">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center text-sm font-medium text-slate-400 transition hover:text-cyan-300"
          >
            ← Back to Workshop
          </Link>
        </div>
      </div>
    </div>
  );
}
