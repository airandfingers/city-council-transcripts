"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { MATURITY_LEVELS, MAX_MATURITY_LEVEL, type MaturityLevel } from "@/app/lib/pipelineMaturity";

const TONE: Record<MaturityLevel, string> = {
  1: "border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-200",
  2: "border-sky-300 bg-sky-50 text-sky-900 dark:border-sky-700 dark:bg-sky-950 dark:text-sky-200",
  3: "border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-700 dark:bg-emerald-950 dark:text-emerald-200",
  4: "border-emerald-400 bg-emerald-100 text-emerald-900 dark:border-emerald-600 dark:bg-emerald-900 dark:text-emerald-100",
};

function label(level: MaturityLevel) {
  return `${MATURITY_LEVELS[level].name} · level ${level} of ${MAX_MATURITY_LEVEL}`;
}

/** Plain badge for places that are already a link (city cards). */
export function MaturityTag({ level, className = "" }: { level: MaturityLevel; className?: string }) {
  return (
    <span
      className={`inline-block rounded-full border px-2 py-0.5 text-xs font-medium ${TONE[level]} ${className}`}
      title={MATURITY_LEVELS[level].short}
    >
      {label(level)}
    </span>
  );
}

/**
 * Badge that opens a short explanation on tap or click (hover-only tooltips
 * don't work on phones). Closes on Escape or a click elsewhere.
 */
export default function MaturityBadge({
  level,
  cityName,
  className = "",
}: {
  level: MaturityLevel;
  cityName: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const ref = useRef<HTMLSpanElement>(null);
  const info = MATURITY_LEVELS[level];

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [open]);

  return (
    <span ref={ref} className={`relative inline-block align-middle ${className}`}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
        className={`rounded-full border px-2 py-0.5 text-xs font-medium whitespace-nowrap focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500 ${TONE[level]}`}
      >
        {label(level)} <span aria-hidden="true">ⓘ</span>
      </button>
      {open && (
        <span
          id={panelId}
          role="note"
          className="absolute left-0 top-full z-20 mt-2 block w-72 max-w-[calc(100vw-2rem)] rounded-md border border-gray-200 bg-white p-3 text-left text-sm font-normal text-gray-700 shadow-lg dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300"
        >
          <span className="block font-semibold text-gray-900 dark:text-gray-100 mb-1">
            How far along is {cityName}?
          </span>
          <span className="block mb-2">{info.short}</span>
          <span className="block mb-2 text-xs text-gray-500 dark:text-gray-400">
            Every page here is made by automated transcription and AI summaries, at every level.
          </span>
          <Link prefetch={false} href="/methodology#maturity" className="text-blue-600 dark:text-blue-400 hover:underline">
            How the levels work →
          </Link>
        </span>
      )}
    </span>
  );
}
