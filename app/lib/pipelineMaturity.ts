/**
 * How far along each city's pipeline is (SITE-PIPELINE-MATURITY-001).
 *
 * Deliberately conservative: a city moves up only when it meets the written
 * criteria below, and the top two levels are reserved until we can honestly
 * claim them. Changing a city's level is a one-line edit here (no migration).
 * A city missing from CITY_MATURITY is treated as level 1 (pioneer).
 */

export type MaturityLevel = 1 | 2 | 3 | 4;

export type MaturityLevelInfo = {
  level: MaturityLevel;
  name: string;
  /** One or two sentences for the badge popover. */
  short: string;
  /** What a city must show to reach this level (methodology page). */
  criteria: string;
};

export const MATURITY_LEVELS: Record<MaturityLevel, MaturityLevelInfo> = {
  1: {
    level: 1,
    name: "Pioneer",
    short:
      "Newly added. We're still tuning how we handle this city's recordings, agendas and speakers, so expect more mistakes here than elsewhere on the site.",
    criteria: "Every city starts here.",
  },
  2: {
    level: 2,
    name: "Developing",
    short:
      "Running for a few months. We fix problems as we find them, and we're still finding new ones, including in speaker names and summaries. Check anything important against the recording.",
    criteria:
      "At least 3 months of coverage, at least 20 meetings published, and no known problem specific to this city left unfixed.",
  },
  3: {
    level: 3,
    name: "Established",
    short:
      "Covered for a year or more, with many meetings processed and corrected. Mistakes still happen.",
    criteria:
      "At least 12 months of coverage, at least 100 meetings published, and no systematic summary error found in the last 3 months.",
  },
  4: {
    level: 4,
    name: "Reviewed",
    short:
      "People regularly spot-check this city's summaries against the recordings.",
    criteria:
      "A standing human review program that spot-checks summaries against recordings. We don't run one yet.",
  },
};

export const MAX_MATURITY_LEVEL: MaturityLevel = 4;

type CityMaturity = { level: MaturityLevel; since: string };

/** Keyed by `${stateCode lowercased}/${slug}`. `since` = coverage start (YYYY-MM-DD). */
export const CITY_MATURITY: Record<string, CityMaturity> = {
  "ca/monterey-park": { level: 2, since: "2026-05-18" },
  "wa/seattle": { level: 2, since: "2026-05-18" },
  "co/fort-collins": { level: 2, since: "2026-06-25" },
  "ca/montebello": { level: 1, since: "2026-08-28" },
  "or/lake-oswego": { level: 1, since: "2026-11-30" },
};

export function cityMaturity(stateCode: string, slug: string): CityMaturity & { info: MaturityLevelInfo } {
  const entry = CITY_MATURITY[`${stateCode.toLowerCase()}/${slug}`] ?? { level: 1 as MaturityLevel, since: "" };
  return { ...entry, info: MATURITY_LEVELS[entry.level] };
}

/** Highest level any city has reached (methodology says which levels are still empty). */
export function highestLevelReached(): MaturityLevel {
  return Object.values(CITY_MATURITY).reduce<MaturityLevel>(
    (max, c) => (c.level > max ? c.level : max),
    1,
  );
}
