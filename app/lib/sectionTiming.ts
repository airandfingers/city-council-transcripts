/**
 * Did the agenda get matched to the wrong parts of the recording?
 * (FIX-AGENDA-SECTION-SLIP-001)
 *
 * Early-2026 Monterey Park sections were timed by matching agenda words to the
 * transcript. In several meetings the match slipped: the "Roll Call" of
 * 2026-02-18 covers 48 minutes of council business, and its summary, quotes
 * and speaker positions describe that business as a roll call. Routine items
 * take a minute or two, so one that runs this long means the times of the
 * whole meeting can't be trusted, not just that item's.
 *
 * Pure, so scripts/validate/section-timing-check.impl.ts can run it.
 */
export const ROUTINE_ITEM_MAX_SECONDS = 10 * 60;

const ROUTINE_ITEM = /^\s*(call to order|flag salute|pledge of allegiance|roll call|adjournment)\b/i;

type TimedSection = { title: string; startTime: number; endTime: number };

export function sectionTimesSlipped(sections: TimedSection[]): boolean {
  return sections.some(
    (s) => ROUTINE_ITEM.test(s.title) && s.endTime - s.startTime > ROUTINE_ITEM_MAX_SECONDS,
  );
}
