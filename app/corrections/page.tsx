import type { Metadata } from "next";
import Link from "next/link";
import AIDisclaimer from "@/app/components/AIDisclaimer";
import {
  CORRECTIONS,
  CORRECTIONS_LOG_START,
  SUSPECTED_SPEAKER_NAMES,
  meetingLabel,
} from "@/app/lib/corrections";
import { formatMeetingDate } from "@/app/lib/formatDate";
import { CONTACT_EMAIL } from "@/app/lib/siteUrl";
import { transcriptPath } from "@/app/lib/transcriptPath";

export const metadata: Metadata = {
  title: "Corrections",
  description:
    "Mistakes we found and fixed in published meetings, and meetings that may still contain wrong speaker names.",
};

const day = (iso: string) => formatMeetingDate(new Date(`${iso}T00:00:00Z`));
const linkClass = "text-blue-600 dark:text-blue-400 hover:underline";

export default function CorrectionsPage() {
  const suspectedCount = SUSPECTED_SPEAKER_NAMES.reduce((n, c) => n + c.slugs.length, 0);

  return (
    <main className="p-8 max-w-2xl mx-auto">
      <nav className="text-sm text-gray-500 dark:text-gray-400 mb-4">
        <Link prefetch={false} href="/" className="hover:underline">
          Cities
        </Link>
        {" / Corrections"}
      </nav>

      <h1 className="text-3xl font-bold mb-2">Corrections</h1>
      <p className="text-gray-600 dark:text-gray-400 mb-10 max-w-prose">
        When we find a significant mistake in a published meeting, we list it here with what we
        changed. We also list meetings we think may still have mistakes. This log began on{" "}
        {day(CORRECTIONS_LOG_START)}, so earlier fixes aren&apos;t included. To report a mistake, email{" "}
        <a href={`mailto:${CONTACT_EMAIL}?subject=Correction`} className={`${linkClass} underline`}>
          {CONTACT_EMAIL}
        </a>
        .
      </p>

      {suspectedCount > 0 && (
        <section id="speaker-names" className="mb-10 scroll-mt-8">
          <h2 className="text-xl font-semibold mb-3">Known problem: speaker names</h2>
          <div className="space-y-3 text-gray-700 dark:text-gray-300 max-w-prose">
            <p>
              Our software labels each voice in a recording, then matches the labels to names. In
              some meetings processed before October 15, 2026, it reused the same label for
              different people. When one of them was given a name, other people&apos;s words could
              appear under that name too, including under council members&apos; names.
            </p>
            <p>
              We fixed the software for new meetings. {suspectedCount} older meetings may still be
              affected, and each one carries a warning. Many of the names in them are right; we
              can&apos;t yet say which are not. Their summaries, quotes and topic entries may repeat
              a wrong name, so check the video before you quote anyone.
            </p>
            <p>
              As we recheck a meeting, we correct the names we can confirm, remove the ones we
              can&apos;t, and add it to the log below.
            </p>
          </div>
          {SUSPECTED_SPEAKER_NAMES.map((c) => (
            <details key={c.city} className="mt-3">
              <summary className="cursor-pointer font-medium">
                {c.city} ({c.slugs.length} {c.slugs.length === 1 ? "meeting" : "meetings"})
              </summary>
              <ul className="mt-2 ml-5 list-disc space-y-1 text-sm">
                {[...c.slugs].reverse().map((slug) => (
                  <li key={slug}>
                    <Link prefetch={false} href={transcriptPath(slug)} className={linkClass}>
                      {meetingLabel(slug)}
                    </Link>
                  </li>
                ))}
              </ul>
            </details>
          ))}
        </section>
      )}

      <section id="log" className="mb-10 scroll-mt-8">
        <h2 className="text-xl font-semibold mb-3">Corrections made</h2>
        <ol className="space-y-6">
          {CORRECTIONS.map((c) => (
            <li key={`${c.date} ${c.title}`} className="max-w-prose text-gray-700 dark:text-gray-300">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {day(c.date)} · {c.city}
              </p>
              <h3 className="font-semibold text-gray-900 dark:text-gray-100">{c.title}</h3>
              <p className="mt-1">
                <strong>What was wrong:</strong> {c.wrong}
              </p>
              <p className="mt-1">
                <strong>What we changed:</strong> {c.changed}
              </p>
              {c.stillOpen && (
                <p className="mt-1">
                  <strong>Still being fixed:</strong> {c.stillOpen}
                </p>
              )}
              <p className="mt-1 text-sm">
                {c.slugs.map((slug) => (
                  <Link key={slug} prefetch={false} href={transcriptPath(slug)} className={`mr-3 ${linkClass}`}>
                    {meetingLabel(slug)}
                  </Link>
                ))}
              </p>
            </li>
          ))}
        </ol>
      </section>

      <AIDisclaimer />
    </main>
  );
}
