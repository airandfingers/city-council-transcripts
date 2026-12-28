import Link from "next/link";
import { correctionsForMeeting, hasSuspectedSpeakerNames } from "@/app/lib/corrections";
import { formatMeetingDate } from "@/app/lib/formatDate";

/**
 * Tells the reader, near the top of a meeting page, that some speaker names
 * may be wrong, or that we corrected the meeting (FEAT-CORRECTIONS-LOG-001).
 * Not dismissable: it's about this page's accuracy. Renders nothing for other
 * meetings.
 */
export default function MeetingAccuracyNotice({
  slug,
  contactEmail,
  className = "",
}: {
  slug: string;
  contactEmail: string;
  className?: string;
}) {
  const [latest] = correctionsForMeeting(slug);
  const suspected = hasSuspectedSpeakerNames(slug);
  if (!latest && !suspected) return null;

  if (suspected) {
    return (
      <aside
        role="note"
        aria-label="Some speaker names may be wrong"
        className={`rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-900 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-100 max-w-prose ${className}`}
      >
        <p>
          <strong>Some speaker names may be wrong.</strong> An older version of our software could
          put one person&apos;s words under another person&apos;s name. We haven&apos;t corrected
          this meeting yet. Summaries and quotes here may repeat the mistake, so check the video
          before you quote anyone.{" "}
          <Link prefetch={false} href="/corrections#speaker-names" className="underline">
            What happened
          </Link>
          {" · "}
          <a
            href={`mailto:${contactEmail}?subject=${encodeURIComponent(`Correction (${slug})`)}`}
            className="underline"
          >
            Report a mistake
          </a>
        </p>
      </aside>
    );
  }

  return (
    <aside
      role="note"
      aria-label="This meeting was corrected"
      className={`rounded-md border border-gray-300 bg-gray-50 px-3 py-2 text-sm text-gray-700 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 max-w-prose ${className}`}
    >
      <p>
        <strong>Corrected {formatMeetingDate(new Date(`${latest.date}T00:00:00Z`))}.</strong>{" "}
        {latest.wrong} {latest.stillOpen && <>Still being fixed: {latest.stillOpen} </>}
        <Link prefetch={false} href="/corrections" className="underline">
          What we changed
        </Link>
      </p>
    </aside>
  );
}
