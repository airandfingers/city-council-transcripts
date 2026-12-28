/**
 * The public corrections log and the list of meetings we suspect still have
 * wrong speaker names (FEAT-CORRECTIONS-LOG-001).
 *
 * Static on purpose: no DB read, no migration, and git keeps the history.
 *
 * When a suspected meeting is repaired and published, do both in one PR:
 *   1. delete its slug from SUSPECTED_SPEAKER_NAMES,
 *   2. add an entry at the top of CORRECTIONS.
 * corrections-check fails if a meeting is in both lists.
 *
 * Say what kind of thing was wrong; don't repeat the false statement, and
 * don't name residents.
 */

export type Correction = {
  /** When the corrected version went live (YYYY-MM-DD). */
  date: string;
  city: string;
  title: string;
  /** Meeting slugs this correction changed. */
  slugs: string[];
  /** What was wrong, in plain words. */
  wrong: string;
  /** What we changed. */
  changed: string;
  /** Anything we know is still wrong. */
  stillOpen?: string;
};

/** Newest first. */
export const CORRECTIONS: Correction[] = [
  {
    date: "2026-12-28",
    city: "Monterey Park",
    title: "City Council, January 21, 2026: wrong or missing speaker names",
    slugs: ["2026-01-21/City Council Meeting_ Jan 21_ 2026"],
    wrong:
      "Some remarks appeared under the wrong person's name, and many remarks by council members and staff had no name. Summaries gave a wrong year, wrong titles for city staff, and wrong details about some votes.",
    changed:
      "We checked the voices again, corrected or added the names we could confirm, and removed names we couldn't. We rewrote the summaries and two topic entries and checked them against the transcript and the city's minutes.",
    stillOpen:
      "About 50 lines keep a name we couldn't fully confirm, a few others may still be wrong, and some remarks have no name.",
  },
  {
    date: "2026-12-28",
    city: "Monterey Park",
    title: "City Council, August 19, 2026: words credited to the wrong people",
    slugs: ["2026-08-19/city-council-regular-meeting"],
    wrong:
      "Our software mixed up several voices, so some remarks by other people appeared under council members' names. Summaries built on those lines repeated some of the mistakes, and five topic pages misdescribed how items were decided.",
    changed:
      "We checked the voices again, corrected the names we could confirm, and removed names we couldn't. We rewrote the affected summaries and topic entries and checked them against the transcript and the city's minutes.",
    stillOpen:
      "This meeting's entry on the Transportation & Transit topic page still misdescribes the decision on the First Transit contract (item 10B). Its entries on the Public Works Events and Sustainability pages also contain mistakes about what was voted on. For those items, rely on the city's minutes.",
  },
];

/** When the log began; earlier fixes aren't listed. */
export const CORRECTIONS_LOG_START = "2026-12-28";

/**
 * Meetings processed before the voice-matching fix of 2026-10-15 where a
 * 2026-12 audit found names that may belong to someone else. The audit finds
 * lines at risk, not proven errors: many of these names are right.
 */
export const SUSPECTED_SPEAKER_NAMES: { city: string; slugs: string[] }[] = [
  {
    city: "Monterey Park",
    slugs: [
      "2021-08-18/city-council-meeting-aug-18-2021",
      "2021-11-03/city-council-meeting-nov-3-2021",
      "2021-12-01/city-council-meeting-dec-1-2021",
      "2021-12-28/city-council-meeting-dec-28-2021",
      "2022-01-19/city-council-meeting-jan-19-2022",
      "2022-02-02/city-council-meeting-feb-2-2022",
      "2022-02-16/city-council-meeting-feb-16-2022",
      "2022-03-02/city-council-meeting-mar-2-2022",
      "2022-03-16/city-council-meeting-mar-16-2022",
      "2022-04-06/city-council-meeting-apr-6-2022",
      "2022-04-20/city-council-meeting-apr-20-2022",
      "2022-05-04/city-council-meeting-may-4-2022",
      "2022-05-18/city-council-meeting-may-18-2022",
      "2022-05-25/city-council-meeting-may-25-2022",
      "2022-06-01/city-council-meeting-jun-1-2022",
      "2022-07-20/city-council-meeting-jul-20-2022",
      "2022-08-01/city-council-meeting-aug-1-2022",
      "2022-10-05/city-council-meeting-oct-5-2022",
      "2022-10-19/city-council-meeting-oct-19-2022",
      "2022-11-02/city-council-meeting-nov-2-2022",
      "2022-12-07/city-council-meeting-dec-7-2022",
      "2023-01-18/city-council-meeting-jan-18-2023",
      "2023-03-15/city-council-meeting-mar-15-2023",
      "2023-04-19/city-council-meeting-apr-19-2023",
      "2023-05-17/city-council-meeting-may-17-2023",
      "2023-06-07/city-council-meeting-jun-7-2023",
      "2023-06-21/city-council-meeting-jun-21-2023",
      "2023-07-05/city-council-meeting-jul-5-2023",
      "2023-10-04/city-council-meeting-oct-4-2023",
      "2024-02-20/city-council-meeting-feb-20-2024",
      "2024-03-26/city-council-meeting-mar-26-2024",
      "2024-06-05/city-council-meeting-jun-5-2024",
      "2024-09-18/city-council-meeting-sep-18-2024",
      "2024-10-16/city-council-meeting-oct-16-2024",
      "2024-11-06/city-council-meeting-nov-6-2024",
      "2024-12-10/city-council-meeting-dec-10-2024",
      "2025-06-04/city-council-meeting-jun-4-2025",
      "2025-06-18/city-council-meeting-jun-18-2025",
      "2025-09-16/city-council-meeting-sep-16-2025",
      "2025-10-15/City Council Meeting_ Oct 15_ 2025",
      "2025-11-05/City Council Meeting_ Nov 5_ 2025",
      "2026-02-04/City Council Meeting_ Feb 4_ 2026",
      "2026-02-18/City Council Meeting_ Feb 18_ 2026",
      "2026-03-04/City Council Meeting_ Mar 4_ 2026",
      "2026-03-18/City Council Meeting_ Mar 18_ 2026",
      "2026-04-01/City Council Meeting_ Apr 1_ 2026",
      "2026-04-15/City Council Meeting_ Apr 15_ 2026",
      "2026-06-09/monterey-park-state-of-the-city-june-9-2026-5-p-m",
      "2026-06-30/city-council-meeting-jun-30-2026",
      "2026-07-01/mpk-city-council-meeting-july-1-2026-6-30-p-m",
    ],
  },
  {
    city: "Seattle",
    slugs: [
      "2026-05-20/Land Use and Sustainability Committee",
      "2026-06-16/city-council",
      "2026-06-18/select-committee-on-seattle-transportation-benefit-district",
      "2026-06-23/public-safety-committee",
      "2026-06-25/select-committee-on-federal-administration-policy-changes",
      "2026-06-30/select-committee-on-the-families-education-preschool-and-pro",
      "2026-07-02/human-services-labor-and-economic-development-committee",
      "2026-07-06/select-committee-on-seattle-transportation-benefit-district",
      "2026-07-07/city-council",
      "2026-07-08/housing-arts-and-civil-rights-committee",
      "2026-07-09/governance-and-utilities-committee",
      "2026-07-15/land-use-and-sustainability-committee",
      "2026-07-17/human-services-labor-and-economic-development-committee",
      "2026-07-21/city-council",
      "2026-07-21/finance-native-communities-and-tribal-governments-committee",
      "2026-07-22/housing-arts-and-civil-rights-committee",
      "2026-07-27/transportation-waterfront-and-seattle-center-committee",
      "2026-07-28/city-council",
      "2026-07-28/public-safety-committee",
      "2026-07-29/governance-and-utilities-committee",
      "2026-08-04/city-council",
      "2026-08-04/finance-native-communities-and-tribal-governments-committee",
      "2026-08-06/transportation-waterfront-and-seattle-center-committee",
      "2026-08-07/economic-and-revenue-forecast-council-meeting-of",
      "2026-08-07/human-services-labor-and-economic-development-committee",
      "2026-08-11/city-council",
      "2026-08-11/public-safety-committee",
      "2026-08-12/housing-arts-and-civil-rights-committee",
      "2026-08-12/libraries-education-and-neighborhoods-committee",
      "2026-08-18/city-council",
      "2026-08-19/land-use-and-sustainability-committee",
      "2026-08-20/transportation-waterfront-and-seattle-center-committee",
      "2026-08-21/human-services-labor-and-economic-development-committee",
      "2026-09-08/public-safety-committee",
      "2026-09-09/housing-arts-and-civil-rights-committee",
      "2026-09-10/select-committee-on-federal-administration-policy-changes",
      "2026-09-11/human-services-labor-and-economic-development-committee",
      "2026-09-11/land-use-and-sustainability-committee",
      "2026-09-15/city-council",
      "2026-09-16/land-use-and-sustainability-committee",
      "2026-09-16/parks-and-city-light-committee",
      "2026-09-17/transportation-waterfront-and-seattle-center-committee",
      "2026-09-18/human-services-labor-and-economic-development-committee",
      "2026-09-22/city-council",
      "2026-09-22/public-safety-committee",
    ],
  },
  {
    city: "Fort Collins",
    slugs: [
      "2026-01-06/city-council-regular-meeting",
      "2026-01-13/city-council-special-meeting",
      "2026-01-14/city-council-special-meeting-meeting-video-starts-at-1-41",
      "2026-01-14/city-council-work-session",
      "2026-04-21/city-council-regular-meeting",
      "2026-10-06/city-council-regular-meeting",
    ],
  },
];

const suspected = new Set(SUSPECTED_SPEAKER_NAMES.flatMap((c) => c.slugs));

/** True when some speaker names in this meeting may be wrong. */
export function hasSuspectedSpeakerNames(slug: string): boolean {
  return suspected.has(slug);
}

/** Corrections made to one meeting, newest first. */
export function correctionsForMeeting(slug: string): Correction[] {
  return CORRECTIONS.filter((c) => c.slugs.includes(slug));
}

/** Meetings whose slug makes a poor label (cut off, or carries upload notes). */
const LABEL_OVERRIDES: Record<string, string> = {
  "2026-01-14/city-council-special-meeting-meeting-video-starts-at-1-41": "City council special meeting",
  "2026-06-09/monterey-park-state-of-the-city-june-9-2026-5-p-m": "State of the City",
  "2026-06-18/select-committee-on-seattle-transportation-benefit-district":
    "Select committee on Seattle Transportation Benefit District",
  "2026-06-30/select-committee-on-the-families-education-preschool-and-pro":
    "Select committee on the Families, Education, Preschool and Promise levy",
  "2026-07-01/mpk-city-council-meeting-july-1-2026-6-30-p-m": "City council meeting",
  "2026-07-06/select-committee-on-seattle-transportation-benefit-district":
    "Select committee on Seattle Transportation Benefit District",
  "2026-08-07/economic-and-revenue-forecast-council-meeting-of": "Economic and revenue forecast council",
};

/** "2026-01-21/City Council Meeting_ Jan 21_ 2026" → "Jan 21, 2026 · City council meeting". */
export function meetingLabel(slug: string): string {
  const [date, ...rest] = slug.split("/");
  const when = new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
  const override = LABEL_OVERRIDES[slug];
  if (override) return `${when} · ${override}`;
  const words = rest
    .join(" ")
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .replace(/ (jan|feb|mar|apr|may|june?|july?|aug|sep|oct|nov|dec) \d.*$/i, "")
    .trim()
    .toLowerCase()
    .replace("seattle center", "Seattle Center");
  return `${when} · ${words.charAt(0).toUpperCase()}${words.slice(1)}`;
}
