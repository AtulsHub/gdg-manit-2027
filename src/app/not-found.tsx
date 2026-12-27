import Link from "next/link";

export default function NotFound() {
  return (
    <main
      id="main-content"
      className="flex min-h-dvh flex-col items-center justify-center px-6 text-center"
    >
      <p className="font-mono text-sm uppercase tracking-[0.2em] text-cyan-300">
        404 — Route Not Found
      </p>
      <h1 className="mt-4 text-4xl font-semibold tracking-tight text-slate-50 sm:text-5xl">
        This agent wandered off the graph.
      </h1>
      <p className="mt-4 max-w-md text-base text-slate-300">
        The page you are looking for does not exist or may have moved.
      </p>
      <Link
        href="/"
        className="mt-8 inline-flex min-h-11 items-center rounded-full bg-gradient-to-r from-blue-500 to-violet-500 px-6 py-2.5 text-sm font-semibold text-white transition hover:opacity-95"
      >
        Back to Workshop Home
      </Link>
    </main>
  );
}
