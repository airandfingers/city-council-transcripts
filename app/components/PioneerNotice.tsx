"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";

const storageKey = (cityKey: string) => `pioneer-notice-dismissed:${cityKey}`;

const subscribeNoop = () => () => {};

function readDismissed(cityKey: string): boolean {
  try {
    return window.localStorage.getItem(storageKey(cityKey)) === "1";
  } catch {
    return false; // storage unavailable: keep showing
  }
}

/**
 * Dismissable notice for level-1 (pioneer) cities. Rendered visible on the
 * server so ISR pages stay static; a viewer who dismissed it stays dismissed
 * via localStorage (per city, per browser). Storage can be unavailable
 * (private windows, blocked site data), so every access is guarded and the
 * notice simply shows again.
 */
export default function PioneerNotice({
  cityKey,
  cityName,
  sinceLabel,
  contactEmail,
  className = "",
}: {
  cityKey: string;
  cityName: string;
  sinceLabel: string | null;
  /** Passed from the server: CONTACT_EMAIL reads a server-only env var. */
  contactEmail: string;
  className?: string;
}) {
  // Read storage via useSyncExternalStore: the server snapshot is "not
  // dismissed" (so ISR HTML shows the notice), the client snapshot reads
  // localStorage, with no setState-in-effect.
  const storedDismissed = useSyncExternalStore(
    subscribeNoop,
    () => readDismissed(cityKey),
    () => false,
  );
  const [dismissedNow, setDismissedNow] = useState(false);
  const dismissed = storedDismissed || dismissedNow;

  if (dismissed) return null;

  const dismiss = () => {
    setDismissedNow(true);
    try {
      window.localStorage.setItem(storageKey(cityKey), "1");
    } catch {
      /* storage unavailable: hidden for this page view only */
    }
  };

  return (
    <aside
      role="note"
      aria-label={`${cityName} is a pioneer city`}
      className={`flex items-start gap-3 rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-900 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-100 max-w-prose ${className}`}
    >
      <p className="flex-1">
        <strong>Pioneer city.</strong> We started covering {cityName}
        {sinceLabel ? ` on ${sinceLabel}` : " recently"} and are still tuning how we handle its
        recordings, agendas and speakers. Expect more mistakes in transcripts, speaker names and
        summaries here than elsewhere on the site.{" "}
        <a
          href={`mailto:${contactEmail}?subject=${encodeURIComponent(`Correction (${cityName})`)}`}
          className="underline"
        >
          Spotted one? Tell us.
        </a>{" "}
        <Link prefetch={false} href="/methodology#maturity" className="underline">
          About the levels.
        </Link>
      </p>
      <button
        type="button"
        onClick={dismiss}
        aria-label="Dismiss this notice"
        className="shrink-0 rounded px-1.5 text-lg leading-none hover:bg-amber-100 dark:hover:bg-amber-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500"
      >
        ×
      </button>
    </aside>
  );
}
