import Link from "next/link";

/**
 * Part 7.5 404 Page: "This door leads nowhere. Back to the hallway?"
 */
export default function NotFoundPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#0E0F14] px-6 text-center text-[#EDE8DF]">
      <p className="font-marker text-lg text-[#D7263D]">404 · LOCKED DOOR</p>
      <h1 className="font-anton mt-3 max-w-xl text-5xl leading-none uppercase sm:text-7xl">
        This door leads nowhere.
      </h1>
      <p className="font-zen mt-4 text-sm text-[#8A94A6]">Back to the hallway?</p>
      <Link
        href="/"
        className="mt-8 inline-flex border-2 border-[#0E0F14] bg-[#FF6A2B] px-6 py-3 font-zen text-xs font-bold tracking-[0.16em] text-[#0E0F14] uppercase shadow-[4px_4px_0_#EDE8DF] transition hover:-translate-y-0.5"
      >
        Return to Hallway
      </Link>
    </main>
  );
}
