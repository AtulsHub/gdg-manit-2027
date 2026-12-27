"use client";

import { useActionState, useState } from "react";
import { Eye, EyeOff, Lock, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { loginAdmin, type AdminLoginState } from "@/app/admin/actions";

const INITIAL_STATE: AdminLoginState = { error: null };

export function AdminLoginForm({ configured }: { configured: boolean }) {
  const [state, formAction, pending] = useActionState(loginAdmin, INITIAL_STATE);
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="mx-auto w-full max-w-md">
      <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-blue-500/30 via-violet-500/20 to-cyan-400/25 p-[1px] shadow-[var(--shadow-glow-blue)]">
        <div className="rounded-[calc(2rem-1px)] bg-[radial-gradient(ellipse_90%_70%_at_50%_0%,rgba(30,58,138,0.35),rgba(5,9,20,0.97)_60%)] p-8 sm:p-10">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-blue-400/30 bg-blue-500/12 text-cyan-300">
            <ShieldCheck className="h-6 w-6" aria-hidden="true" />
          </div>

          <h1 className="mt-5 text-center text-2xl font-semibold tracking-tight text-slate-50 sm:text-3xl">
            Admin Access
          </h1>
          <p className="mt-2 text-center text-sm text-slate-300">
            Enter the organizer password to view workshop readiness and
            configuration status.
          </p>

          {!configured ? (
            <div
              role="alert"
              className="mt-6 rounded-xl border border-amber-400/40 bg-amber-500/10 p-3.5 text-sm text-amber-200"
            >
              <code className="font-mono text-xs">ADMIN_PASSWORD</code> is not
              set in your environment variables. Add it to{" "}
              <code className="font-mono text-xs">.env.local</code> and restart
              the server.
            </div>
          ) : null}

          <form action={formAction} className="mt-7 space-y-5">
            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-semibold uppercase tracking-[0.16em] text-slate-300"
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
                  required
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

            {state.error ? (
              <p
                role="alert"
                className="rounded-xl border border-rose-400/35 bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-200"
              >
                {state.error}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={!configured || pending}
              className="inline-flex h-12 w-full items-center justify-center rounded-xl bg-gradient-to-r from-blue-500 via-indigo-500 to-violet-500 text-sm font-semibold text-white shadow-[0_12px_32px_-12px_rgba(79,70,229,0.75)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {pending ? "Verifying..." : "Unlock Admin Dashboard"}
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
    </div>
  );
}
