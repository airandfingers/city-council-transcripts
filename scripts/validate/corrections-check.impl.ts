import assert from "node:assert/strict";
import {
  CORRECTIONS,
  SUSPECTED_SPEAKER_NAMES,
  correctionsForMeeting,
  hasSuspectedSpeakerNames,
  meetingLabel,
} from "../../app/lib/corrections";
import { RETIRED_MEETING_SLUGS } from "../../app/lib/retiredMeetings";
import { renderTranscriptTextPage } from "../../app/lib/transcriptText";

const suspected = SUSPECTED_SPEAKER_NAMES.flatMap((c) => c.slugs);
const corrected = CORRECTIONS.flatMap((c) => c.slugs);

assert.equal(new Set(suspected).size, suspected.length, "a suspected meeting is listed twice");
for (const slug of [...suspected, ...corrected]) {
  assert.match(slug, /^\d{4}-\d{2}-\d{2}\/[^/]+$/, `not a meeting slug: ${slug}`);
  assert.ok(!(slug in RETIRED_MEETING_SLUGS), `retired slug, use its replacement: ${slug}`);
  assert.ok(!meetingLabel(slug).includes("Invalid"), `bad date: ${slug}`);
}
for (const slug of corrected) {
  assert.ok(!hasSuspectedSpeakerNames(slug), `both corrected and suspected: ${slug}`);
  assert.ok(correctionsForMeeting(slug).length > 0);
}
CORRECTIONS.forEach((c, i) => {
  assert.equal(new Date(`${c.date}T00:00:00Z`).toISOString().slice(0, 10), c.date, `bad date: ${c.date}`);
  assert.ok(c.slugs.length > 0 && c.wrong && c.changed, `incomplete entry: ${c.title}`);
  if (i > 0) assert.ok(CORRECTIONS[i - 1].date >= c.date, "CORRECTIONS must be newest first");
});

assert.equal(meetingLabel("2026-01-21/City Council Meeting_ Jan 21_ 2026"), "Jan 21, 2026 · City council meeting");
assert.equal(meetingLabel("2026-07-07/city-council"), "Jul 7, 2026 · City council");

// The plain transcript page carries the warning only for suspected meetings.
const page = (slug: string) =>
  renderTranscriptTextPage({ slug, title: "T", dateLabel: "D", cityName: "C", turns: [] });
if (suspected.length > 0) assert.ok(page(suspected[0]).includes("/corrections#speaker-names"));
assert.ok(!page("2099-01-01/none").includes("/corrections"));

console.log("corrections-check: ok");
