"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Application error boundary caught:", error);
  }, [error]);

  return (
    <main
      id="main-content"
      className="flex min-h-dvh flex-col items-center justify-center px-6 text-center"
    >
      <p className="font-mono text-sm uppercase tracking-[0.2em] text-blue-300">
        Something went wrong
      </p>
      <h1 className="mt-4 text-3xl font-semibold tracking-tight text-slate-50 sm:text-4xl">
        We hit an unexpected runtime error.
      </h1>
      <p className="mt-4 max-w-md text-base text-slate-300">
        Please try reloading this view or return to the main workshop page.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
        <button
          type="button"
          onClick={reset}
          className="inline-flex min-h-11 items-center rounded-full bg-gradient-to-r from-blue-500 to-violet-500 px-6 py-2.5 text-sm font-semibold text-white transition hover:opacity-95"
        >
          Try Again
        </button>
        <Link
          href="/"
          className="inline-flex min-h-11 items-center rounded-full border border-slate-600 px-6 py-2.5 text-sm font-medium text-slate-200 transition hover:border-slate-400 hover:text-white"
        >
          Return Home
        </Link>
      </div>
    </main>
  );
}
