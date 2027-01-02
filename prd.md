# Product Requirements

## Implementation Status Summary

- 🔄 FEAT-CORRECTIONS-LOG-001 — Public `/corrections` page, plus a warning on meetings whose speaker names may be wrong. Draft PR, waiting on the owner's decision
- ✅ FEAT-MEETING-OUTLINE-001 — Meeting page: the Timeline tab is a nested agenda outline, each timeline moment under its agenda item, with a ＋ line for moments the agenda doesn't cover. PR open, `batch-ready`
- ✅ FEAT-TLDR-SUMMARY-TOGGLE-001 — Meeting page: the TL;DR expands in place to the full Summary with a small icon; the full-width Summary section is gone when there's prose to show. PR open, `batch-ready`
- 🔄 FEAT-GLOBAL-TOPIC-GROUPING-001 — `/topics` groups areas by the transcriber's global topic tag (`InterestArea.globalTopicId`); prod migration applied 2026-10-28; ships in the 2026-10-29 batch
- ✅ FIX-GLOBAL-TOPICS-NAV-001 — Header shows a cross-city Topics link before a city is picked, leading to a new `/topics` page
- ✅ FIX-ISR-PREFETCH-001, FIX-CITY-PAGE-PAYLOAD-001, FIX-TRANSCRIPT-PAGE-PAYLOAD-001, FIX-CRAWLER-BUDGET-001 — Vercel ISR reads (1M/month shared Hobby quota, ~1.8M/month pace in October): no link prefetching, city pages carry each meeting once, smaller meeting pages, non-SEO crawlers disallowed. PR open, `batch-ready`
- 🔄 FIX-NEON-TOPIC-PAGES-CHEAP-404-001 — Topic detail pages refresh on publish instead of hourly; unknown cities/topics/meetings 404 from the cached catalog without waking Neon. Built on a branch; **deploy on or after 2026-10-01** (September's compute cap)
- ✅ FIX-NEON-TAG-ONLY-CACHES-001 — Shared data caches refresh only on publish (no hourly TTL wakes), one meeting query per transcript render, canonical transcript links. Shipped early (PR #82, 2026-09-23) before September's cap
- ✅ CHORE-WARM-CACHE-AFTER-DEPLOY-001 — Warm the page cache automatically after each production deploy; doubles as outage insurance when Neon compute is suspended
- ✅ FIX-NEON-HTTP-ADAPTER-001 — Prisma held a persistent Neon connection open on every warm instance, blocking scale-to-zero; moved reads to Neon's HTTP driver with a transaction-capable fallback client
- ✅ FIX-NEON-COMPUTE-CACHING-001 — Cache the homepage city list, sitemap and search corpus so visitors/crawlers stop waking Neon's compute; make the publish-time cache purge finer-grained
- ✅ FIX-STALE-SITE-URL-DOMAIN-001 — Stale `transcripts.ayoshitake.com` fallbacks + repeated/mislabeled "agenda fetch looks stuck" digest alert
- ✅ US-LOCALDB-001 — Local Postgres for development
- ✅ FIX-ALERT-AGEGATE-NULLMEETING-001 — Age-gate interest-area alerts with no meetingId
- ✅ FEAT-ADMIN-DIGEST-ALWAYS-001 — Route all automated admin alerts through the daily digest only
- ✅ FIX-ALERT-DEDUP-001 — Dedup repeat createMeetingUpdateAlert calls per meeting
- ✅ FEAT-EMAIL-UPCOMING-NOAGENDA-001 — Collapse redundant no-agenda copy in UpcomingMeeting email
- ✅ FEAT-MEETINGCARD-STATUS-CTA-001 — Gate "View summary & transcript" CTA on meeting status
- ✅ FEAT-MEETINGFILTER-STATUS-001 — Add status/upcoming filter to city meeting list (client-side scope)
- ✅ FEAT-ADMIN-DIGEST-SUBSCRIBER-SUMMARY-001 — Weekly subscriber-count summary (no PII) appended to the admin digest
- ✅ US-ALERT-001 — Subscribe to a city's upcoming agenda items
- 🔄 US-ALERT-002 — Notify ahead of an upcoming vote (core mechanism shipped; no guaranteed lead time)
- ✅ US-ALERT-003 — Topic watch alerts
- 📋 US-PREF-001 — Optional topic preferences (distinct from US-ALERT-003 — see note)
- 📋 US-PREF-002 — "What's new since you last checked" digest
- 📋 US-PREF-003 — Tune suggestions from behavior, not just stated preference
- 📋 US-SUMMARY-TOPIC-LINKS-001 — Hyperlink topic mentions in summaries to interest-area pages
- 📋 US-REEL-001 — Auto-generated highlight clips
- 📋 US-REEL-002 — Shareable / embeddable clip pages
- 📋 US-REEL-003 — Social-ready clip exports
- ✅ FIX-RECAP-ALERTS-NEVER-CREATED-001 — Past-meeting recap alerts are never created for stub-seeded meetings (fixed entirely in `city-council-transcriber`; user decided against a historical backfill given the real 160-meeting/4-city scope found)
- ✅ FIX-TIMESTAMP-LABEL-EMPTY-001 — Meeting page renders a dangling "at __" with no timestamp
- ✅ FIX-ANNOTATEDTEXT-REMAINDER-DUP-001 — Cursor-based (not length-sum) remainder reconstruction in `AnnotatedText`/`annotateTextPlain`, so a `references` entry dropped by `isValidRef` can't desync the remainder slice and re-render already-shown text
- ✅ FEAT-SEARCH-NORMALIZE-HIGHLIGHT-001 — Normalize + highlight city/topic search matches
- ✅ FEAT-SEARCH-SERVERSIDE-SURFACE-001 — Expand search to summary items/topics, move server-side (deliberately no Postgres FTS/`pg_trgm` — a server-side function reusing existing search.ts logic, at this data volume; explicit revisit trigger documented)
- 🔄 FEAT-VIDEO-POSTER-001 — Video thumbnail instead of a black first frame (AC-1/AC-3 shipped for YouTube; AC-2 mp4 poster is a real, ~100-meeting Seattle-only gap, blocked on a server-side frame-grab — client-side canvas capture confirmed CORS-blocked against real data)
- 🚫 FIX-EXTERNAL-VIDEO-LABEL-001 — Label external video links (e.g. FCTV) and note VPN blocking (on hold by user decision — needs a per-city source-name design choice first)
- ✅ FIX-STALE-AGENDA-PREDICATE-001 — "Agenda fetch looks stuck" digest copy corrected to match what `agendaLastFetchedAt` actually proves (investigated the write path across both repos; found a real, narrower gap than the plan suspected)
- 📋 FEAT-SEARCH-CLICK-ANALYTICS-001 — Usage analytics (search queries, page/topic clicks) to drive future topic curation — backlog write-up only, zero analytics infra exists today, real privacy/storage questions unresolved
- ✅ FEAT-FORTCOLLINS-INTEREST-AREAS-001 — Curate and generate Fort Collins interest areas (9 areas curated, generated across all 51 meetings, published to production Neon — 459 status rows, 0 skipped — and live-verified on `/co/fort-collins/topics`; also found Montebello's list is equally empty, documented not fabricated)
- ✅ FEAT-CITY-HOT-TOPICS-001 — Surface hot topics on the city page (new narrow `getInterestAreaSummariesForCity` query + shared `TopicCard` component; verified live against real Fort Collins production data, all 5 ACs)
- ✅ FIX-INTERESTAREA-COUNT-CONSISTENCY-001 — Topics index and detail page disagree on meeting counts
- ✅ FIX-MEETING-LAYOUT-ALIGNMENT-001 — Meeting page padding/alignment/blank-space cleanup (verified live against the real Fort Collins Sept 1, 2026 meeting page)
- ✅ FIX-REFERENCE-HEADING-001 — "Reference" section heading doesn't match its content or its own link text
- ✅ FIX-SUMMARY-GATE-NULL-001 — Summary blocks silently dropped when `meeting.summary` is null
- ✅ FEAT-MEETING-TIER-DEDUP-001 — TL;DR / Summary / Timeline repeat the same content — taken up 2026-11-13 by FEAT-TLDR-SUMMARY-TOGGLE-001 + FEAT-MEETING-OUTLINE-001

## Active Stories

### FIX-EMAIL-ADDRESSES-IN-LOGS-001 — Keep subscribers' email addresses out of logs

**Status:** In review (2027-01-01)

**As a** subscriber
**I want** my address used only to email me
**So that** it doesn't sit in server or public CI logs

- [x] Send and failure logs name the alert or the Resend id, never the address
- [x] The admin digest result has no addresses: `publish-scheduled.yml` prints it in this public repo's Actions logs
- [x] The correction email link on `/corrections` is underlined, so it doesn't rely on color alone

### CHORE-PUBLIC-SURFACE-GATE-001 — Operator tools live in the dashboard, and a check keeps it that way

**Status:** ✅ Done (2026-12-31)

**As the** operator
**I want** the public site to hold only what visitors need
**So that** operator tools stay in the operator dashboard

- [x] Alert review and meeting-title editing are off the site. The dashboard already sends alerts through the keyed API; holding one is `POST /api/admin/alerts/[id]/cancel`
- [x] Gate `public-surface-check`: every Server Action and API route checks a key or token first, or is listed with the reason it's public. It also runs before every `npm run build`, so a deploy can't skip it
- [x] Review requests are rate limited like the other forms

### CHORE-SITE-HARDENING-001 — Browser safety headers, patched packages, checks before every build

**Status:** In review (2027-01-02), for the 2027-01-07 batch

**As a** reader
**I want** the site to load only what it's meant to, from tested code, and to promise only what it has
**So that** I can trust it

- [x] Every response has a Content-Security-Policy, `nosniff`, `X-Frame-Options` and a referrer policy; `x-powered-by` is gone. YouTube and Granicus players still load
- [x] Known package advisories go from 19 to 1 (esbuild, low, Windows dev server only)
- [x] `npm run build` first runs every gate that needs no build or browser (`run-gates.mjs --before-build`), so each preview and production deploy is checked without GitHub Actions
- [x] The home page no longer promises each council member's vote, which the data doesn't have
- [ ] After deploy: play one YouTube and one Granicus meeting


### FEAT-CORRECTIONS-LOG-001 — Public corrections log and warnings on suspected meetings

**Status:** ✅ Done (2026-12-28) — PR #129, for the 2026-12-31 batch; the owner approved the page, warnings and wording

**As a** reader of a meeting page
**I want** to know when a meeting was corrected, or may still have mistakes
**So that** I can judge how far to trust it

Owner request (2026-12-28): keep a changelog of public revisions and warn on meetings we suspect contain errors; "Goal to be conscientious and transparent."

- [x] `app/lib/corrections.ts` holds the log and the 101 suspected meetings (50 Monterey Park, 45 Seattle, 6 Fort Collins). Static: no DB read, migration or contract change
- [x] `/corrections` explains the speaker-name problem, lists the meetings and logs corrections; linked from the footer, methodology page and sitemap
- [x] Meeting page: a warning near the top of suspected meetings, a "Corrected" note on corrected ones. The plain transcript page and topic entries carry the warning too
- [x] Gate `corrections-check`: valid dates and slugs, and no meeting is both suspected and corrected
- [ ] Owner decides whether the Developing maturity level still fits these three cities: its criteria say no known city-specific problem is left unfixed

### FEAT-MEETING-OUTLINE-001 — The Timeline tab is a nested agenda outline

**Status:** ✅ Done (2026-11-13) — PR open, `batch-ready` for the 2026-11-19 batch (stacked on FEAT-TLDR-SUMMARY-TOGGLE-001)

**As a** reader of a meeting page
**I want** the Timeline to read like the agenda, with what happened under each item
**So that** I can see where each moment fits in the meeting, and what happened that the agenda didn't list

Owner request (2026-11-13): "Timeline might well be the nested outline view we were thinking about. It might basically look like the agenda (but super enhanced version and including lines for things the agenda is missing)."

**Data facts that shaped it:**
- No agenda item carries a timestamp for current meetings. `TopicSummary` holds theme clusters (`tag_*`) now, and `MeetingSegment` exists only on a few old Monterey Park meetings. So each timeline bullet is attached to its item by **matching words**, not by time.
- `AgendaItemVersion` has no order column. The publisher inserts a scrape's items in agenda order, so the **first revision's row id** gives the position. The old sort by `sourceItemId` (a CivicClerk id) scrambled it. The pre-meeting Agenda tab used that sort too and is fixed here.
- Older Monterey Park meetings' `TopicSummary` rows *are* the agenda (`section_10_A` under `section_10`, with outcomes). Those are used when there are no agenda rows.

**Acceptance criteria:**
- [x] `app/lib/outline.ts` is pure and does the following:
  - Nests the agenda: lettered items go under the last numbered item, and `7.A` goes under 7.
  - Attaches a bullet only on a confident match. A shared bill or resolution number counts; one shared ordinary word doesn't.
  - Keeps follow-on lines with the item being discussed:
    - two shared words carry a line with no time limit
    - one shared word carries it within 20 minutes
    - a bare motion/vote carries it within 10 minutes
    - a line between two of an item's lines joins that item if they're within 30 minutes
  - Never inherits into or out of procedural moments (public comment, call to order, roll call, adjourn, proclamations), and never carries a line that names another item's bill number or "Item 10H".
  - Gives each unmatched bullet its own "＋" line in meeting order.
  - Returns `null` (flat Timeline unchanged) when there's no agenda or under 25% of the timeline matched.
- [x] Held-out sweep over all 81 Jul–Nov 2026 meetings with an `agenda.json` and timeline bullets (53 Seattle, 14 Fort Collins, 8 Monterey Park, 6 Montebello). None of them were used for tuning.
  - Result: 59 get the outline, 22 keep the flat Timeline.
  - Every carried/filled attachment was reviewed by hand. The first sweep caught Seattle's "Public Comment" soaking up the staff reports and votes after it; that's why the time bounds and the procedural guards exist.
- [x] `app/components/MeetingOutline.tsx` (server-rendered) shows:
  - Item number, title and play link, with an outcome line clamped to 2 lines.
  - Nested sub-items.
  - A run of quiet procedural items collapsed to one dim line ("1–8 Call to Order · Flag Salute · …").
  - A heading's quiet sub-items folded into "N more".
  - A legend for ＋.
- [x] No new DB read, no migration and no contract change. The page query only adds `TopicSummary.topicId`.
- [x] New gate `outline-check` covers real meetings of each agenda shape (fixtures in `scripts/validate/fixtures/outline/`):
  - MP 2026-11-04 (numbered + lettered)
  - FC 2026-10-20 (partial agenda, numbering restarts)
  - Montebello 2026-11-12 (unnumbered caps headings)
  - Seattle 2026-11-10 (no agenda → flat)
  - MP 2026-04-15 (section topics)
- [x] Checked locally (Docker DB with one meeting's agenda rows seeded from its `agenda.json`, then removed) with bundled Chromium

**Follow-ups, not done:**
- Matching is heuristic. A miss shows as a ＋ line, never under the wrong item, but some ＋ lines are agenda items whose wording differs from the bullet.
- A durable `AgendaItemVersion.sortOrder`/parent column would replace the row-id ordering. It needs a migration + contract bump, so it was deliberately left out of this batch.

**Files:**
- `app/lib/outline.ts` (new)
- `app/components/MeetingOutline.tsx` (new)
- `app/components/TopicsPanel.tsx` (`BulletBody` extracted; a tab can carry custom content)
- `app/transcripts/[...slug]/page.tsx`
- `scripts/validate/outline-check*` + fixtures
- `scripts/validate/gates.json`

### FEAT-TLDR-SUMMARY-TOGGLE-001 — The TL;DR expands in place to the Summary

**Status:** ✅ Done (2026-11-13) — PR open, `batch-ready` for the 2026-11-19 batch

**As a** reader of a meeting page
**I want** the TL;DR to open into the full Summary where I'm already reading
**So that** the page doesn't spend a full-width section repeating the same story under the TL;DR/Timeline row

Owner request (2026-11-13): "maybe the TLDR toggles to Summary with a clever, low profile icon that expands it to summary. that saves vertical section space." First step of the parked FEAT-MEETING-TIER-DEDUP-001 direction ("`summary` = collapsed/secondary").

- [x] `app/components/TldrToggle.tsx`: the heading reads "TL;DR" (glossary term) with a small gray expand icon (arrows out); clicking swaps the cell to "Summary" with the prose and a collapse icon (arrows in). Real `<button>` with `aria-expanded`/`aria-controls`
- [x] Both states are in the server-rendered HTML; only visibility changes, so the cached page, crawlers and find-in-page still see the summary prose. No fetch, no new DB read
- [x] Only prose moves: `SUMMARY_BLOCK` rows, the `meeting.summary` fallback, and the pre-meeting `meal` tier (with its "based on the published agenda" caption and subscribe form)
- [x] The Summary section still renders below for its non-prose states: topic cards (older pipeline), upcoming/held-not-transcribed copy, no-recording copy, request-a-summary link, subscribe forms
- [x] No icon when there's nothing to expand to; a meeting with a summary but no TL;DR line opens on the Summary
- [x] Checked locally (Docker DB, bundled Chromium) collapsed and expanded

**Files:** `app/components/TldrToggle.tsx` (new), `app/transcripts/[...slug]/page.tsx`.
### FIX-AGENDA-SECTION-SLIP-001 — No summaries from the wrong part of the recording

**Status:** 🔄 In Progress (2026-12-27)

**As a** reader
**I want** an agenda item's summary to be about that item
**So that** I'm not told the roll call was a 48-minute housing debate

- [x] `app/lib/sectionTiming.ts`: a routine item (call to order, flag salute, roll call, adjournment) longer than 10 minutes means the meeting's agenda was matched to the wrong parts of the recording
- [x] Those meetings' Agenda tab shows the item titles and a one-line note; times, summaries, actions, quotes and positions are left out of the response, not just hidden. No database change
- [x] Matches Monterey Park 2026-02-04, 02-18, 03-04, 04-01 and 04-15
- [ ] 2026-03-18 has the same problem without a long routine item, so the rule misses it; it needs its sections rebuilt or removed in the transcriber

### SITE-PIPELINE-MATURITY-001 — Each city shows how far along its pipeline is

**Status:** 🔄 In Progress (2026-12-01)

**As a** reader
**I want** to see how new and how tested a city's coverage is
**So that** I know how much to trust its transcripts and summaries

The user's direction (2026-12-01): rank how mature each city's pipeline is, explain the rank in a tooltip, give new cities a dismissable "pioneer" disclaimer, and be conservative about how good anything is.

**Design:**
- Four levels in `app/lib/pipelineMaturity.ts`: 1 Pioneer, 2 Developing, 3 Established, 4 Reviewed. Each has written criteria for moving up. A city missing from the map counts as level 1. Changing a level is a one-line PR, with no migration and no DB read.
- Starting levels (conservative): Monterey Park, Seattle and Fort Collins are at 2; Montebello (8 meetings published) and Lake Oswego (live 2026-11-30) are at 1. No city is at 3 or 4. Last week's invented-votes fix (transcriber FIX-SUMMARY-PHANTOM-MOTIONS-001) is why nothing claims "Established".
- Badge with a tap/click explanation (not hover-only, so it works on phones) on the city page header and on the meeting page next to the city breadcrumb. City cards show a plain tag, because a card is already a link.
- Level-1 cities show a dismissable amber notice on the city and meeting pages. It renders visible in the ISR HTML and is hidden client-side from localStorage, so the pages stay static and add no Vercel reads.
- `/methodology#maturity` lists the levels, their criteria, and which cities are at each one.

**Requester conversion rule (to build when a city first leaves level 1; nothing is sent now):**
- When a city moves from Pioneer to Developing, send one "now covered" email to each **confirmed** (`ACTIVE`) `CITY_COVERAGE_REQUEST` subscriber whose requested name matches the city. The email offers city updates with one click (they already double-opted in, so no second confirmation) and has the usual manage/unsubscribe link.
- Never email `PENDING` (unconfirmed) requests. The address may not be theirs, and the confirmation email told them to ignore it if they didn't ask.
- Don't auto-enroll anyone in ongoing alerts; they get updates only if they click.
- While a city is at level 1, send nothing to requesters (the user's "minimize messages until stable").
- As of 2026-12-01 there are 0 confirmed requests. The single Lake Oswego request is `PENDING`, so the rule would send nothing yet.

**Acceptance criteria:**
- [ ] Badge plus explanation on the city and meeting pages; tag on city cards; works at 390px; light and dark.
- [ ] The pioneer notice shows only for level-1 cities, can be dismissed, stays dismissed per city in the same browser, and still works when storage is blocked.
- [ ] The methodology section lists all 4 levels, with "No city is at this level yet" where true.
- [ ] `npm run test:gates` passes; ships in the Thursday batch (`batch-ready`).
- [ ] Later: the requester "now covered" email, built when the first city graduates to level 2 and a confirmed request exists.

### FIX-RETIRED-MEETING-REDIRECTS-001 — Merged Montebello meetings redirect to the meeting that replaced them

**Status:** 🔄 In Progress (2026-11-08)

**As a** visitor following an upcoming-meeting email link
**I want** a merged meeting's old URL to take me to the meeting page that replaced it
**So that** the link doesn't 404 after the duplicate is removed

**Origin:** transcriber FIX-MONTEBELLO-AGENDA-VIDEO-DUP-001. Montebello's agenda stub and its YouTube recording were published as two meetings for Sep 9, Sep 23, Oct 14, Oct 28 and Nov 6. The transcriber merges each agenda into the recording's meeting and deletes the agenda-only row; this must deploy first.

**Acceptance Criteria:**
- [x] `app/lib/retiredMeetings.ts`: static map of the 5 retired slugs; `proxy.ts` 308s `/transcripts/`, `/transcript-text/` and `/meeting-tabs/` for them (no DB read)
- [x] `transcript-path-check`: every retired slug redirects on all 3 routes, targets don't redirect again, other paths untouched
- [x] Meeting page hides the Transcript section unless the meeting is PUBLISHED (follow-up to FIX-ISR-LAZY-PAYLOADS-001: agenda-only pages showed a link to an empty plain transcript)
- [x] Two Seattle duplicates added (2026-11-11, transcriber FIX-SEATTLE-AGENDA-VIDEO-DUP-001): `2026-11-04/select-budget-committee-meeting` and `2026-11-05/select-budget-committee-meeting-public-hearing-session-i` → the agenda meeting for that date
- [ ] Deployed, then the transcriber cleanup runs; old URLs 308 to the kept pages in prod

### FIX-TRANSCRIPT-SLUG-DECODED-PARAMS-001 — Meeting pages with a space in the slug stopped loading

**Status:** 🔄 In Progress (2026-11-05) — PR open; merge alone (site broken)

Since the Next 16.4.4 bump (#112, merged 2026-11-02) route `params` arrive decoded. `resolveTranscriptSlug` compared them with the encoded canonical path, so every slug with a space (44 of 479 meetings, all `%20`) redirected to itself: an endless 308 loop, for visitors and crawlers alike.

- [x] Segments that already equal the decoded slug count as canonical; only ones that still decode further (an encoded `/`) redirect
- [x] `transcript-path-check`: the decoded form of the canonical path doesn't redirect, and no redirect target loops once decoded
- [x] Local production build: the Apr 1, 2026 Monterey Park meeting returns 200 (was 308 to itself, live)
- [ ] Live: the 44 `%20` URLs in the sitemap return 200
### FIX-ISR-LAZY-PAYLOADS-001 — Meeting and city pages load bulky content only on demand

**Status:** 🔄 In Progress (2026-11-05) — PR open, for the next batch deploy after the ISR window resets

Covers FIX-TRANSCRIPT-LAZY-LOAD-001, FEAT-TRANSCRIPT-PLAIN-PAGE-001, FIX-MEETING-TABS-LAZY-001 and FIX-CITY-PAGE-RECENT-ONLY-001.

As the operator I want each page view to cost fewer Vercel ISR read units (metered per 8 KB), because on 2026-11-05 the Hobby team had used 936,590 of its 1,000,000 units. A meeting page was ~465 KB, about 300 KB of it the collapsed transcript, sent twice (as HTML and again as React's hydration data). Rendering the text on the server doesn't remove the second copy: Next.js serializes server output into the page data as well. City pages were ~430 KB because they rendered all ~250 meetings and sent them again as MeetingFilter props.

- [x] Transcript: `TranscriptViewer` fetches the turns from the meeting's plain transcript page when the `<details>` opens (reader or citation click), never on page load. A citation that arrives before the turns waits for them, then scrolls (Playwright: `?t=4008` landed at 1:01:15 in the visible box).
- [x] Plain page `/transcript-text/<slug>`: script-free HTML with the turns as `div.t[data-s][data-e][data-i]`, linked from the meeting page and in the sitemap for published meetings, so search keeps the transcript text.
- [x] Hidden tabs (Minutes, Agenda, Council Members & Votes) load from `/meeting-tabs/<slug>` (JSON) when opened; all of a page's tabs share one fetch. The page query no longer reads lines, segments or speaker summaries.
- [x] City page renders upcoming meetings plus the 30 most recent past ones; "Show all", a search, a status filter or the oldest-first sort fetch `/<state>/<city>/all-meetings`.
- [x] All three new routes are ISR-cached like the pages (`revalidate = false`, generated on first request; local `next start`: MISS then HIT). `/api/revalidate` purges a meeting's three URLs together (`meetingContentPaths`), including on roster changes, and the city list with the city page; the publisher warms whatever it reports. `robots.ts` disallows the two JSON routes; they also send `X-Robots-Tag: noindex`.
- [x] Local production build: meeting page 465 KB → 92 KB (plain transcript 111 KB, tab data 27 KB, both only when opened); Monterey Park city page 429 KB → 86 KB (full list 90 KB, only when asked).
- [x] Gates: new `lazy-content-check`; all pass
- [ ] Live: ISR read units per day fall; plain transcript pages get indexed (Search Console)

### FIX-GRANICUS-EMBED-SEEK-001 — Timestamps play on Granicus-only meetings

**Status:** 🔄 In Progress (2026-11-05) — PR open

As a reader on a meeting that only has a Granicus recording (Monterey Park's Nov 4, 2026 regular meeting the day after), I want "▶ Play from" and every timestamp to play that moment, the way they do for YouTube.

Cause: Granicus was link-out only, because a 2026-09-17 test said its `entrytime` parameter doesn't seek. That test ran in headless Chromium, which can't decode Granicus's H.264 stream at all, so `currentTime` stayed 0 whatever the URL said. In Playwright's WebKit (which decodes H.264) the embedded player honors `entrytime`: 600 → 606 s, and a src swap to 3000 → 3004 s.

- [x] `VideoPlayer` embeds the Granicus player (`app/lib/granicus.ts`: `entrytime`, `autostart`, `embed=1`; https `*.granicus.com` only, anything else keeps the link fallback). `?t=` opens it at that moment, paused
- [x] Registered with `VideoSyncProvider`: a timestamp click reloads the iframe at the moment with autostart (src assignment, no remount, so the dock still works). Position can't be read across origins, so the transcript doesn't follow along; citation clicks still scroll it
- [x] `canAutoSeek("granicus")` is true, so topic pages link Granicus meetings to `?t=` like YouTube
- [x] Check: `scripts/validate/meeting-day-check` (embed URLs, host allowlist)
- [x] Browser check (Playwright WebKit, local dev, Jul 1 2026 Monterey Park): `?t=600` opened at 600 paused; clicking 1:06:48 docked the player, reloaded at 4008 and played (4009 → 4022 over 12 s); clicking it again restarted at 4008
- [ ] Live check on the preview, and on a real iPhone (Safari autoplay rules for a reloaded cross-origin iframe)

### FIX-UPCOMING-PAST-DAY-001 — A meeting stops being "upcoming" when its day ends

**Status:** 🔄 In Progress (2026-11-05) — PR open

As a resident on Nov 5, I don't want the Nov 4 special meeting listed under "Upcoming".

Cause: `getUpcomingMeetingSlugs` kept a SCHEDULED meeting upcoming until 2 days after midnight UTC of its date, and the city page is cached until the next publish (`revalidate = false`), so "now" was whenever it last rendered. MeetingCard also showed "Upcoming meeting" on every SCHEDULED row, including 93 Monterey Park rows from 2010–2011.

- [x] `app/lib/upcoming.ts`: a meeting is upcoming through its calendar day in the city's time zone (CA/WA Los Angeles, CO Denver, unknown states Los Angeles, which only ever flips late)
- [x] Recomputed in the browser after hydration (`useCityToday`, `useSyncExternalStore`, no hydration mismatch), so a cached page is right the next morning without any re-render, Neon read or ISR write
- [x] Past SCHEDULED badge: "Transcript pending" up to 14 days after, then none. Meeting page badge and "hasn't happened yet" note switch the same way (`ByMeetingDay`). The "Pending" filter includes them
- [x] Check: `scripts/validate/meeting-day-check`
- [ ] Live: Monterey Park's Nov 4 special meeting under Past Meetings, "Transcript pending"

### FIX-TOPIC-PURGE-CHANGED-ONLY-001 — A publish purges only the topic pages it changed

**Status:** 🔄 In Progress (2026-11-05) — PR open

As the operator I want each publish to purge only the topic pages whose content changed, because the transcriber re-reads every purged page right after (`warm_site`), and purging all ~70 topic pages on every call made that ~110 pages per publish, metered as Vercel ISR reads. That made a second daily publish too expensive.

- [x] `/api/revalidate` city call takes `topic_slugs`; purges those plus the topics that list a meeting it refreshes. Meeting call: only the topics listing that meeting. No `topic_slugs` (older publisher, retry) purges all, as before
- [x] Topic pages no longer read the shared catalog (`sitemap` tag fires on every call, which would have made every topic page stale anyway): `getInterestArea` checks a topic catalog under its own `topic-catalog` tag; the city comes from `getKnownCity` (no tagged read). The route refreshes the topic catalog only when the set of topics changed, and then purges every topic page
- [x] Gates: `catalog-lookup-check` updated; all pass
- [x] Local production build: after a call naming one topic, that page was MISS and two others stayed HIT; a meeting call purged that meeting's 9 topics and left another HIT; a call without `topic_slugs` purged all three
- [ ] Live: the transcriber's `Warmed site (purged pages)` drops from ~110 URLs

### FEAT-GLOBAL-TOPIC-GROUPING-001 — /topics groups a city's own areas under their global topic

**Status:** 🔄 In Progress (2026-10-28) — prod migration applied and tags published; awaiting the 2026-10-29 batch deploy

FIX-GLOBAL-TOPICS-NAV-001 grouped areas by shared slug, and that misses more than renamed areas. The transcriber drops a baseline area when the city has its own area tagged with that global topic (`_merge_baseline_areas`), so Fort Collins has no `housing` or `privacy_surveillance` slug: its `housing_affordability_zoning` and `flock_cameras` replace them. Seattle's `tenant_protections` and `encampments_homelessness` were missing for the same reason. The tag lived only in the transcriber's config.

- [x] `InterestArea.globalTopicId` (nullable `VARCHAR(100)`), migration `20261028200000_add_interest_area_global_topic_id`; contract 2.3 → 2.4
- [x] `/topics` groups by `globalTopicId ?? slug`, counting distinct cities. A city can have several areas in one topic, and each gets a chip labelled with its own name. A never-discussed area is dropped when the same city has a discussed one in that topic.
- [x] Topic name comes from a baseline row, then the row whose slug is the topic id, then the most common name. Description comes from baseline rows only: a city's custom description is classifier text and can contradict the grouping (Monterey Park's `housing` says it is "distinct from … Tenant Protections").
- [x] `getSharedTopics` falls back to slug grouping if the column is missing. It is the only reader of the column (every other `InterestArea` read has an explicit `select`), so deploying before the migration can't 500 anything. Verified locally by renaming the column: `/topics` 200, slug grouping, one logged error.
- [x] Transcriber (`city-council-transcriber`, same story ID) publishes `global_topic_id`, but only once Neon has the column. Until then it writes the old payload and hash, so nothing rewrites daily. Once the column lands, one write per city backfills the tags.
- [x] Verified end to end against local Postgres: published all cities' real areas locally, then `/topics` showed Fort Collins and Seattle under Housing, Privacy and Homelessness
- [x] **Prod step:** `npx prisma migrate deploy` against Neon (additive, nullable). Applied 2026-10-28 after `migrate status` showed only this migration pending.
- [x] After the next daily publish: confirm prod rows have `globalTopicId` (2026-10-28 16:57 publish: FC 7/14, Montebello 7/12, Monterey Park 9/30, Seattle 9/14 tagged; `tenant_protections`, `housing_affordability_zoning` → housing, `flock_cameras` → privacy_surveillance, `encampments_homelessness` → homelessness)
- [ ] After the batch deploy: `/topics` shows the grouping

### FIX-GLOBAL-TOPICS-NAV-001 — Topics in the header before a city is picked

**Status:** ✅ Done (2026-10-28) — PR open, `batch-ready`

The header's Topics tab only appeared inside a city, so the home page (and Glossary/Methodology) offered no way to browse topics. There was also no cross-city topics page to link to. The transcriber gives every city the same baseline interest areas under the same slug, so the site can group them without a `globalTopicId` column.

- [x] `/topics` lists every interest-area slug tracked in 2+ cities and discussed in at least one, busiest first. Each city appears as a link to its own topic page, with its meeting count.
- [x] Header shows "Topics" → `/topics` when no city is selected; inside a city, the city's own Topics tab replaces it (never two Topics links)
- [x] Cached data layer (`getSharedTopics`, `shared-topics` tag fired by `/api/revalidate`), force-dynamic route like the home page: no ISR read, no Neon read per view
- [x] `/topics` in the sitemap, so warm-cache primes it after a deploy
- [x] `shared-topics-check` gate covers the grouping
- [x] Header wraps at phone width instead of overflowing (live was already 6px too wide on the home page and 160px on city pages at 375px)
- [x] Follow-up: custom areas tagged with a global topic under a different slug (e.g. Seattle `tenant_protections` → housing) → FEAT-GLOBAL-TOPIC-GROUPING-001

### FIX-ISR-PREFETCH-001 — Page views no longer read every linked page from the ISR cache

**Status:** ✅ Done (2026-10-21) — PR open, `batch-ready`

The shared Vercel Hobby quota is 1M ISR reads a month, and counciloris.com was past 1.2M by Oct 20; the target is ≤ ~333k. ISR reads are metered per 8 KB. No `<Link>` set `prefetch`, so each visit pulled the full RSC payload of every in-view linked page before anyone clicked. Measured on production 2026-10-20 (sandboxed Chromium): the home page pulled every city page (Monterey Park 606 KB, Seattle 355 KB, Fort Collins 214 KB), and a transcript page pulled its city page through the breadcrumb.

- [x] Every `<Link>` under `app/` sets `prefetch={false}` (no viewport or hover prefetch; a click still fetches the page once)
- [x] `no-prefetch-check` gate fails on any `<Link>` without it, or on `router.prefetch()`; mutation-tested (removing it from `CityCard` fails the gate)
- [x] Local build, same data, per visit in 8 KB units (main → branch): home 129 → 10, Monterey Park city page 556 → 35, a long Monterey Park transcript 178 → 105 (→ ~75 with FIX-TRANSCRIPT-PAGE-PAYLOAD-001)
- [ ] After deploy: Vercel → Usage → ISR Reads trends to ≤ ~11k/day (was ~60k/day)

### FIX-CITY-PAGE-PAYLOAD-001 — City pages carry each meeting once, without full summaries

**Status:** ✅ Done (2026-10-21) — PR open, `batch-ready`

Monterey Park's city page was 899 KB of HTML and 589 KB of RSC on production. `MeetingFilter` read `q` with `useSearchParams()`, which made it client-only on the cached page, so the page also rendered every meeting as its Suspense fallback: the list appeared twice. Every meeting's full `summary` went to the browser too, though text search has been server-side since FEAT-SEARCH-SERVERSIDE-SURFACE-001.

- [x] `useSearchParams()` moved into a tiny `UrlQueryListener` child in its own Suspense boundary. The list renders on the server once, and no-JS HTML still has every meeting. Only the visitor's typing writes `?q=`, so a shared `?q=` link isn't stripped on load
- [x] Cards get `summaryExcerpt` (first ~280 chars, only when there's no logline) instead of `summary`. The "Matches in summary" excerpt now comes from the server search (`summarySnippet`), computed the same way
- [x] Local build, same data (main → branch): Monterey Park 599 → 270 KB HTML and 410 → 107 KB RSC; Fort Collins 347 → 103 and 225 → 36
- [x] Browser check: search narrows and writes `?q=`, clearing removes it, a shared `?q=` link fills and filters, Back restores the query, no-JS HTML has all 125 meetings, no page errors. Results and "Matches in …" excerpts identical to main for 5 queries

### FIX-TRANSCRIPT-PAGE-PAYLOAD-001 — Smaller meeting pages

**Status:** ✅ Done (2026-10-21) — PR open, `batch-ready`

A long meeting page is ~830 KB (about 100 ISR read units per view). Each transcript turn repeated ~600 bytes of utility classes, and every turn's props carried speaker ids, a UUID and the roster title map.

- [x] Turn styles moved to `.tx-*` classes in `globals.css` (same look; checked computed styles)
- [x] The server resolves each turn's speaker label; `TranscriptViewer` gets `{label, startTime, endTime, text, firstId}`
- [x] Local build, Monterey Park 2026-07-15: 806 → 614 KB HTML, 297 → 267 KB RSC
- [ ] Decide whether the collapsed transcript should load only when opened. That would take a long meeting page to roughly 100–150 KB, but search engines would no longer index transcript text

### FIX-CRAWLER-BUDGET-001 — Crawlers that send no visitors stay off the site

**Status:** ✅ Done (2026-10-21) — PR open, `batch-ready`

Every crawler fetch of a cached page is an ISR read. Search engines that send visitors stay allowed, because blocking them would cost SEO.

- [x] `robots.txt` disallows SEO-tool and backlink crawlers (AhrefsBot, SemrushBot, MJ12bot, DotBot, DataForSeoBot, BLEXBot, Barkrowler, serpstatbot), search engines with no US audience (PetalBot, YandexBot), and more AI training crawlers (Applebot-Extended, cohere-ai, Diffbot, ImagesiftBot, Timpibot). Googlebot, Bingbot, Applebot, DuckDuckBot and OAI-SearchBot stay allowed
- [x] Sitemap: city and topics-index pages say `daily`, not `hourly`, and carry `lastmod` (the city's newest meeting update). Transcript `lastmod` is the meeting's `updatedAt`, not its date (future dates on scheduled meetings made it untrustworthy)
- [ ] Vercel → Firewall: turn on the Bot Protection and AI Bots managed rules (an airandfingers team member; blocked requests never reach the ISR cache)

### FEAT-TRANSCRIPT-DOCK-PLAYER-001 — Clicking a timestamp plays the moment without dragging the reader down the page

**Status:** 🔄 In Progress (2026-10-08) — PR open, `batch-ready`

As a reader on a meeting page, I want a summary or topic timestamp to play that moment without scrolling me to the bottom of the page, so I can keep reading and click the next one.

Cause: the transcript already scrolls inside its own 750 px box, but the "jump to this moment" effect called `card.scrollIntoView()`, which scrolls every scrollable ancestor too, so the page landed at the transcript at the very bottom. `TimestampLink` also scrolled to `#video` itself.

- [x] Seekable player (YouTube/mp4): the click seeks and plays, and if the video is off-screen it pops into a corner mini-player (`DockableVideo`). The page doesn't move. It goes back in place when the reader scrolls to the video or closes it. Classes only, no remount, so the YouTube iframe never reloads
- [x] Transcript jumps scroll only the transcript box (`container.scrollTo`), keep Auto Scroll on, and are handled once per click. Before, the effect re-ran on every playback tick and could pull the box back to an old citation
- [x] No seekable player (Granicus link-out, or YouTube still loading): open the transcript and jump to it, with a "↑ Back to where you were" button. The mini-player's "Show in transcript" uses the same button
- [x] Browser check on the preview (headless Chromium, 2026-10-08), YouTube (Montebello 09-23) desktop and phone, and mp4 (Fort Collins 09-22): `scrollY` 0 → 0, docked, 0 iframe reloads, transcript box scrolled to the line, Auto Scroll still on. No player (YouTube API blocked): jumped to the transcript, then the back button returned to 0. The first run caught long smooth scrolls switching Auto Scroll off; fixed with instant jumps past two screens
- [ ] On a real phone: the docked video draws (headless showed the phone dock black, likely just no headless video decode)
### FIX-TOPIC-CONFIDENCE-LEGEND-001 — Say what the % on a topic's meeting history means

**Status:** ✅ Complete (2026-10-11), waiting for the Thursday batch

User: "for a topic, meeting history. there is % number next to each meeting and a tooltip, but the tooltip has no explanation what that % number is." The badge's only explanation was a hover `title`, which never shows on touch screens and appears late on desktop.

- [x] One line under "Meeting history" says the % is how sure the AI is that the meeting discussed the topic, and that low numbers can be a passing mention (shown only when a meeting has a confidence)
- [x] Badge tooltip reworded in plain language; `aria-label` for screen readers
### FEAT-TOPIC-VIDEOS-001 — Topic pages list the videos made about them

**Status:** 🔄 In Progress (2026-10-13) — PR open

A topic page and the videos made about it should link to each other (transcriber FEAT-ISSUE-PAGE-REEL-LINKS-001). The first is the Fort Collins climate-goals supercut (https://youtu.be/VGBsxi4CUSA), whose YouTube description links to `/co/fort-collins/topics/climate_goals`.

- [x] `app/lib/topicVideos.ts`: checked-in list keyed by state/city/topic (a handful of hand-uploaded videos; no Neon reads)
- [x] `TopicVideoCard`: thumbnail link to YouTube, no player or iframe until clicked
- [x] "Videos" section on the topic page, above the subscribe box, only when the topic has videos
- [ ] The Fort Collins `climate_goals` topic is published by the transcriber (the page 404s until then)
### FIX-CITY-CARD-LABEL-001 — City cards say what a city page holds

**Status:** ✅ Done (2026-10-16) — PR open, `batch-ready`

The home page's city cards ended in "View meetings", but a city page also leads with the topics being discussed. The card's screen-reader name ("View transcripts for …") matched neither.

- [x] Card call-to-action reads "Meetings and topics"
- [x] Accessible name is "<City>, <State>: meetings and topics", so it contains the visible text (WCAG 2.5.3)
- [x] Home page e2e test selects cards by the new name; it no longer pins the city count to 2 (the directory has 3) or expects a one-paragraph About section, both of which already failed on main

### FIX-NEON-CACHE-MISS-LOGS-001 — One command for an airandfingers team member to pull cache-miss request logs

**Status:** 🔄 In Progress (2026-10-05)

Compute is still 9–13 active h/day with the transcriber down to one Neon touch a day, so the remaining wakes are site cache misses. Production's logs live under the airandfingers Vercel team, which the maintainer's CLI login can't see.

- [x] `scripts/vercel-cache-misses.mjs` (`npm run vercel:misses`): wraps `vercel logs --json`, appends to a gitignored `.vercel-logs/requests.jsonl` deduped by id (retention is short, so `--watch` accumulates a day), reports non-HIT serverless requests by route, status, odd URL spelling and UTC hour
- [x] Walkthrough for the developer: `docs/vercel-cache-miss-logs.md`
- [x] Verified fetch + dedupe against a Hobby project of the maintainer's (JSON carries `cache`, `requestPath`, `responseStatusCode`, `source`; no IP/UA) and the report on synthetic misses
- [ ] Developer runs it for a day; triage the top missing routes

### CHORE-BATCH-MERGES-001 — One production deploy per weekly batch, not per PR

**Status:** 🔄 In Progress (2026-10-06) — PR open

Each production deploy re-renders the whole site from Neon (~80–85 MB of transfer, measured 2026-10-06), whatever the PR changed. PRs are merged by hand.

- [x] `docs/batch-merges.md`: weekly Thursday batch, skip weeks with no visitor-facing change, hold near the Neon cap, exceptions merge alone
- [x] `scripts/batch-prs.sh`: builds `batch/YYYY-MM-DD` from `batch-ready`-labelled PRs (or given numbers) with merge commits, runs gates, opens the batch PR. Merging it with "Create a merge commit" marks each PR merged. Dry-run tested on #92 + #93 with macOS bash 3.2
- [x] Dependabot grouped weekly (minor+patch / major / actions)
- [x] CLAUDE.md Git Workflow rule
- [ ] First real batch

### FIX-UPCOMING-NEXT-REGULAR-001 — Upcoming list always shows the next regular council meeting

**Status:** 🔄 In Progress (2026-10-07) — PR open, `batch-ready`

The city page's Upcoming group showed only the soonest meeting when collapsed. If a special meeting, work session or commission meeting came first, the next regular council meeting was hidden behind "Show more".

- [x] `app/lib/upcoming.ts`: `collapsedUpcoming` shows the soonest meeting plus the next regular council meeting when that's a different one (at most 2; meetings in between stay behind "Show N more"). "Regular" means a council meeting that isn't special/work session/study session/workshop/briefing/committee/commission/board/closed session, since Seattle and Montebello titles are plain "City Council"
- [x] `MeetingFilter` uses it in place of the fixed `DEFAULT_VISIBLE_UPCOMING = 1`
- [x] `upcoming-collapse-check` gate with real titles from all four cities

### FIX-NEON-PER-MEETING-REFRESH-001 — A city refresh no longer re-renders every transcript page

**Status:** 🔄 In Progress (2026-10-08) — PR open, verified on a preview, `batch-ready`

Every `/api/revalidate` call purges the site-wide `CACHE_TAGS`, and every transcript page read the catalog (`sitemap` tag) for its cheap-404 check, so each daily sync window made all ~430 transcript pages stale and the transcriber's warm re-rendered the whole site: ~80 MB of Neon egress a day (confirmed 2026-10-08: sampled transcript pages back to 2011 all rendered at the minute of the window's refresh).

- [x] `isKnownMeeting`: existence check cached per meeting under its own `meetingTag` (sha256-hashed slug, under Next's 256-char tag cap); the transcript page uses it instead of the catalog. Trade-off: an unknown slug costs one small query the first time, then its "no" is cached
- [x] `/api/revalidate` city refresh: refreshes the pages and existence checks of meetings with `updatedAt >= changed_since` (default lookback 48 h; every transcriber write sets `updatedAt`, so it over-includes rather than misses). `meeting_id` refresh does the same for its meeting. Existence tags expire immediately (`{ expire: 0 }`), so a new meeting never gets a cached 404
- [x] Transcriber sends `changed_since` = its last acknowledged refresh start minus 15 min (FIX-NEON-PER-MEETING-REFRESH-001 there)
- [x] `per-meeting-refresh-check` gate (mutation-tested); `catalog-lookup-check` updated
- [x] Preview (2026-10-08): POSTed a window-shaped Seattle refresh (36 meetings changed in 26 h). Three untouched Seattle transcript pages stayed HIT with their ages still counting (31/30/29 s); a touched one and `/wa/seattle` came back REVALIDATED then fresh; unknown slugs still 404; link recovery still works
- [ ] Follow-up: the document refresh bumps `Meeting.updatedAt` even when nothing changed, so ~36 Seattle meetings/day still re-render. Only bump it when the documents actually change

### FIX-TRUNCATED-LINKS-001 — Cut-off links from video descriptions land somewhere useful

**Status:** 🔄 In Progress (2026-10-03) — PR open

YouTube shortens long description links for display (`https://counciloris.com/transcripts/2026-0...`), and until the channel has advanced features (about two months of history) people can't always click them, so they copy the shortened text and hit a dead-end 404.

- [x] `app/lib/linkRecovery.ts`: strip a trailing `...`/`…`, then prefix-match against the cached meeting catalog (no Neon). Prefixes under 4 characters are too vague to guess
- [x] Meeting page: one match → 307 to it (a guess, not a permanent move); several → "Which meeting did you mean?" list, newest first, with city and date (`noindex, follow`); none → 404
- [x] `app/not-found.tsx`: site-wide friendly 404 that explains shortened links and points to the city list (static, no data)
- [x] `link-recovery-check` gate; all gates green; verified on a local production build (307 for unique prefixes incl. a real `…`, list for `2026-07-2...`, friendly 404 otherwise)

### FEAT-MOMENT-CARD-001 — "What was this moment about?" for visitors arriving from a video

**Status:** 🔄 In Progress (2026-10-03) — PR open

User objective: someone who watches a short clip should be able to jump to that moment in the meeting and, at a glance, learn what the issue was about, automatically. Every video description and closing card already links to `/transcripts/<slug>?t=<seconds>`; until now that opened a long meeting page with nothing about the moment.

- [x] `MomentCard` at the top of the meeting page when `?t=` is present: the innermost agenda item (TopicSummary) covering that second, its summary lead (first two sentences, rest behind "More"), up to 3 key points, the outcome, "▶ Play from m:ss", and "Follow this issue" links to topic pages whose discussion in this meeting covers that second
- [x] Client-side selection from data already on the page (`topicSummaries` + `endTime`, discussed POSTMEETING `interestAreaStatuses`), so the cached HTML serves every `?t=` value with no per-visit DB access
- [x] `moment-check` gate (innermost span, topic coverage, key-point parsing, lead split); full gates green including the Playwright 404 test
- [x] Verified locally (Docker DB) on desktop and mobile: card only with `?t=`
- [ ] Follow-up, **FEAT-VIDEO-PAGES-001** (after the YouTube uploader exists): a page per published video (embed, the video's own summary, this card's agenda context), fed by a `ReelVideo` table the transcriber publishes

### FIX-NEON-ENCODED-PATH-REDIRECT-001 — Encoded URL spellings no longer render from Neon on every request

**Status:** 🔄 In Progress (2026-10-03) — PR open

Found by city-council-transcriber INVESTIGATE-NEON-STRAY-WAKES-001's live probes (wait for Neon to suspend, send one request class, watch the endpoint). `/transcripts/2026-09-02/city%2Dcouncil%2Dregular%2Dmeeting` was a cache MISS on every request: Next decodes `%2D` in `params`, so the page rendered the real meeting without redirecting, while the cache keyed on the raw URL. Each crawler fetch was a full transcript render and a 5-minute compute wake. `%5F` topic URLs cost one wake per variant. 404s were verified free (PR #83).

- [x] `app/lib/canonicalPath.ts`: decodes only RFC 3986 unreserved escapes (`%2D` `%2E` `%5F` `%7E`, letters, digits), which `encodeURIComponent` never produces, so the result is the canonical spelling; `%20`, `%2F`, `%25` and non-ASCII are untouched
- [x] `proxy.ts`: 308 to the canonical path (query kept); early return for paths without `%`; no DB; excludes `_next/`, `api/` and files with extensions
- [x] `encoded-path-check` gate: canonical paths, including legitimately encoded ones, never redirect; variants redirect to a fixed point
- [x] Local production build: encoded variants → 308 (query preserved); `Housing_%20Arts` not redirected; `/methodology` 200
- [ ] After deploy: re-run the round-B probe against production (expect 308 and Neon staying idle)

### FEAT-METHODOLOGY-PAGE-001 — Public "How we make this" page

**Status:** 🔄 In Progress (2026-10-02)

Every YouTube reel description links to `/methodology` (city-council-transcriber FEAT-REEL-DESCRIPTION-001), so it must exist before the first public upload. Plain-language explanation of recordings → transcripts → summaries → topics → short videos, with where each step goes wrong, and the video editing rules (framing cards, source timecodes, chronological order, previews show the problem, AI-selected vs hand-edited, people by role).

- [x] `app/methodology/page.tsx` (static, no DB reads)
- [x] Linked from the site-wide `AIDisclaimer` footer; added to `sitemap.ts`
- [ ] Owner review of the copy before merge

### FIX-NEON-TOPIC-PAGES-CHEAP-404-001 — Stop stray requests from waking Neon

**Status:** 🔄 Built; merge and deploy on or after 2026-10-01 (see "Rollout")

**As** the site operator on Neon's free plan (≤6.7 active h/day target),
**I want** requests that miss the page cache to be answered without a database read wherever possible,
**so that** crawler traffic stops costing a ≥5-minute compute wake per stray URL.

**Why:** after FIX-NEON-TAG-ONLY-CACHES-001 shipped (2026-09-23), wakes stayed at ~4/hour with the transcriber stopped. A `pg_stat_user_tables` diff over 39 quiet minutes (2026-09-24 16:01–16:40 UTC, 3 outside wakes) showed almost no reads. Each wake was one stray request:
- a topic detail page rebuilt after its 1-hour `revalidate` window (`InterestArea` + `InterestAreaMeetingStatus`);
- one full transcript render of a URL the cache didn't know;
- several `Meeting`/`City` lookups that found nothing, i.e. 404s, which are never cached.

**Design:**
- `topics/[slug]` uses `revalidate = false`. `/api/revalidate`'s city-level refresh also calls `revalidatePath("/[state]/[city]/topics/[slug]", "page")`. Every interest-area writer in the transcriber already ends with that city refresh plus a site warm-up (`_publish_interest_areas` → `city_changed`; preview-status writes happen inside the Neon sync window, followed by `refresh_site_after_neon_sync`).
- `getCityByParams`, `getInterestArea` and the transcript page's `getMeeting` check the cached sitemap catalog (`getSitemapCatalog`, tag-only) first. Unknown → not found with no query. If the catalog is empty or fails to load, they fall back to Neon, so a broken cache never 404s real pages. A new meeting read against a still-stale catalog gets an uncached 404, and the next request renders it.

**Acceptance Criteria:**
- [x] New `catalog-lookup-check` gate: known cities, topics and meetings are found, unknown ones aren't, each lookup checks the catalog before Prisma and falls back when it's unavailable, and the topic-route pattern matches the real directory
- [x] Local production build against Docker Postgres (`log_statement=all`):
  - unknown `/transcripts/x/y`, `/transcripts/nope`, `/zz/nowhere`, `/wa/nowhere`, `/wa/seattle/topics/nope` → 404 with 0 statements, once the catalog is cached;
  - a known topic page repeats with 0 statements;
  - a city `/api/revalidate` for Seattle, and a `meeting_id` one, each make topic pages in *every* city re-render exactly once (Monterey Park included), then 0 again.
  - The topic page now looks up the topic before the city, so an unknown topic in a known city costs no query.
- [x] lint, build, roster, cache-boundary, prisma-tx-boundary and transcript-path gates pass. `routes-not-found-check` fails only on the missing Python `playwright`, same as on `main`
- [ ] After the Oct 1 deploy: sampled topic pages are `HIT`, not `STALE`; the Neon wake rate falls below ~3/hour

**Rollout:** merge on or after 2026-10-01, after September's cap resets (a deploy wipes the page cache, and a paused Neon can't rebuild it). Then run the transcriber runbook in the `neon-compute-stopgap` notes.

### FIX-NEON-TAG-ONLY-CACHES-001 — Stop hourly cache expiry from waking Neon's compute

**Status:** ✅ Shipped 2026-09-23 (PR #82, `b3c80a7`), ahead of the planned Oct 1 date: deployed before September's cap and warmed by `warm-cache.yml`

**As** the site operator on Neon's free plan (target ~50 of 100 CU-h/month, i.e. ≤6.7 active h/day),
**I want** the site to read Neon only when content actually changed,
**so that** normal visitor and crawler traffic never wakes the compute.

**Why:** after `FIX-NEON-HTTP-ADAPTER-001` and the post-deploy cache warming, compute was still ~80–90% active. Production probes on 2026-09-22 ruled out ISR eviction: 29/30 random transcript pages were cache HITs 3.4h after warming, and prefetch (`RSC`, `?_rsc=`) and `?utm_*` variants were HITs too. What remained:
- The four `unstable_cache` entries (`getCitiesForNav` — fetched by `SiteHeader` on every page view — `getCities`, `getSitemapCatalog`, `getSearchCorpusForCity`) expired hourly. Each re-read Neon on its own schedule, so each could cost a separate ≥5-minute wake every hour a visitor showed up.
- The transcript page ran its meeting lookup twice per render (`generateMetadata` and the page).
- Two links (`[state]/[city]/page.tsx`, `topics/[slug]/page.tsx`) inserted the raw slug, unlike every other link.

**Design:**
- The four entries use `revalidate: false`. `getCities`/`getCitiesForNav` get a new `cities` tag. `/api/revalidate` already fires every `CACHE_TAGS` value (stale-while-revalidate), so it is now their only refresh trigger. The transcriber's sync window must call it after its own Neon writes, not just the publish sweep: that's a city-council-transcriber change shipping alongside this one.
- `updateMeetingTitle` also fires the `search-corpus` tag, since the search corpus holds titles.
- The transcript page shares one React `cache()`d meeting lookup between metadata and page.
- New `app/lib/transcriptPath.ts` gives one canonical `/transcripts/…` path. The page 308-redirects segments that aren't canonically encoded (e.g. `a%2Fb`) to it, without a DB read.

**Found by testing, not assumed:** Next normalizes percent-encoded unreserved characters (`%5F`, `%2D`) in `params`, so the page can't see those variants, even though production caches them as separate cold renders. Catching them needs `proxy.ts`, which runs on every request. That, and caching "not found" answers (404s currently always MISS and query Neon), wait until the Vercel request logs show that traffic actually matters.

**Acceptance Criteria:**
- [x] Local production build against Docker Postgres, counting statements with `log_statement=all`: repeat requests to `/api/cities`, `/`, `/sitemap.xml` and a transcript page run 0 queries
- [x] A DB change is NOT served until `/api/revalidate` fires. After it fires, each cache re-reads exactly once (`/api/cities` +1, `/` +1, `/sitemap.xml` +5), serves the new value, then returns to 0
- [x] First render of a transcript page runs the meeting query once (previously twice)
- [x] Canonical URLs (including `%20` slugs) don't redirect; `a%2Fb/c` → 308 `/transcripts/a/b/c`. New `transcript-path-check` gate asserts canonical URLs never redirect and every redirect target is canonical
- [x] lint, build, roster, cache-boundary, prisma-tx-boundary gates pass (`routes-not-found-check` fails only on the missing Python `playwright`, same as on `main`)
- [ ] After the Oct 1 deploy: `neon_usage.py --activity` trends toward ≤6.7 active h/day

**Rollout:** do not merge before 2026-10-01 00:00 UTC. September's compute cap is expected ~Sep 23 20:48 UTC. A production deploy wipes the page cache, and with Neon suspended nothing can rebuild it, so the site would 500. On Oct 1: merge/deploy, let `warm-cache.yml` run, then ship the transcriber changes.

### FIX-NEON-HTTP-ADAPTER-001 — Stop Prisma holding a Neon connection open on every warm instance

**Status:** ✅ Done (2026-09-22)

**As** the site operator on Neon's free plan (100 CU-h/month, fixed 5-minute scale-to-zero),
**I want** the app to stop holding a database connection open between requests,
**so that** the compute can actually suspend and stop burning the monthly compute allowance.

**Why:** `FIX-NEON-COMPUTE-CACHING-001` cut query *volume*, but compute stayed ~90%+ active. A live diagnosis on 2026-09-22 found the real cause: a bare `new PrismaClient()` holds a persistent Postgres connection for as long as a Vercel instance stays warm, independent of traffic — one connection was observed open 28+ minutes having run a single `SELECT 1` health check while the endpoint never suspended. On Neon, a held connection blocks auto-suspend regardless of query volume, so caching alone could never fix it.

**Design:** the default export now uses `PrismaNeonHTTP` (one independent HTTPS request per query — nothing to hold open) when `DATABASE_URL` points at a `*.neon.tech` host, and the stock client otherwise so local Docker Postgres dev keeps working. Deliberately **not** `PrismaNeon` (the WebSocket adapter every guide shows): Neon's docs require its Pool/Client be "connected, used, and closed within a single request handler", so a module-scope singleton would either error on stale sockets or recreate the same held-open problem, and doing it properly would force all 21 importers to change shape.

**The catch, found by testing rather than assuming:** `PrismaNeonHTTP` rejects `startTransaction()`, and Prisma opens an *implicit* transaction for more operations than expected. Measured against the live database: reads (incl. deep relation loads, `count`, `groupBy`), `create`, `update`, `delete`, `deleteMany` all work over HTTP; **`upsert`, `createMany`, `updateMany` do not**. (The initial assumption that a simple `upsert` compiles to a single `INSERT ... ON CONFLICT` was wrong.) So a second, lazily-constructed, transaction-capable `prismaTx` client covers exactly those 10 call sites — all on cron/admin/subscribe paths, never on hot read paths. An instance serving only reads never constructs it and never connects.

**Acceptance Criteria:**
- [x] Default client uses the Neon HTTP adapter on Neon hosts; falls back to the stock client for local Postgres (verified by running the real module against a `localhost` URL)
- [x] Identical results between old and new clients across 9 representative query shapes + the heaviest 8-relation transcript query (1,475 lines), compared **including runtime types** so a `Date` silently becoming a string would be caught — no drift found
- [x] `prismaTx` handles `upsert`/`createMany`/`updateMany`; 10 call sites migrated across `alerts.ts`, `digest.ts`, `adminDigest.ts`, `subscribe.ts`
- [x] No behavior change from splitting clients: the codebase has zero `$transaction` calls, so nothing was atomic across statements before
- [x] New `prisma-tx-boundary-check` gate (TypeScript AST, not regex) fails the build if a transaction-requiring op lands on the HTTP client; mutation-tested — catches all 6 violation shapes incl. nested relation writes, with no false positive on `prismaTx`
- [x] `tsc`, `eslint`, `next build`, roster + cache-boundary gates pass (`routes-not-found-check` fails only on a missing Python `playwright` in this environment — pre-existing, unrelated)
- [ ] Live: confirm on the preview deployment, then production, that the compute now reaches `suspend_compute` during a clean idle window

**Not done:** interactive transactions remain unavailable on the default client by design. If one is ever needed, move that path to `prismaTx` (which supports them) or to `PrismaNeon` with a per-request lifecycle — documented in `app/lib/prisma.ts`.

### FIX-NEON-COMPUTE-CACHING-001 — Stop uncached page/crawler/search reads from waking Neon's compute

**Status:** ✅ Done (2026-09-21)

**As** the site operator on Neon's free plan (100 CU-hours/month, fixed 5-minute scale-to-zero),
**I want** the hot, crawler-facing and per-keystroke reads cached,
**so that** traffic does not keep the compute endpoint awake and the site stays under its monthly allowance.

**Why (measured):** September was at 88.18/100 CU-h with the cap projected Sep 23. Compute is billed by *active time* and the endpoint never scaled above its 0.25 CU floor (350.8 active h × 0.25 = 87.7 vs 88.18 metered), so query cost is irrelevant — every DB read on a quiet hour is a ≥5-minute wake. The homepage, `sitemap.xml` (linked from robots.txt) and the search Server Action each queried Neon on every request. The larger cause was the local transcriber worker (fixed in `city-council-transcriber`, FIX-NEON-SYNC-WINDOW-001); this is the site-side half so traffic can't re-pin the endpoint awake.

**Changes:**
- `getCities()` (homepage) is `unstable_cache`d, 1h, and now `select`s only the five fields `CityCard` renders. `unstable_cache` round-trips through JSON, so the old `Omit<City,…>` shape's `Date` fields would have been `Date`s on a miss and strings on a hit while the type still said `Date`.
- New `getSitemapCatalog()` (1h, tagged) replaces the sitemap's `1 + 2×cities` queries per hit with three per cache window. `getMeetingSlugsForCity` stays deliberately **uncached** — `/api/revalidate` builds its purge list from it. `getCitySlugsOnly` removed (no remaining callers).
- Search: the per-city corpus is cached (`getSearchCorpusForCity`, 1h, tagged) and matched in Node by a new pure `matchMeetingsInCorpus` (`app/lib/searchCorpus.ts`) — semantics unchanged. Keyed by city, never by query. Measured largest corpus (monterey-park, 236 meetings) ≈ 0.5 MB vs Vercel's ~2 MB Data Cache item limit; a warning logs past 1.5 MB.
- `/api/revalidate`: optional `include_transcripts` (default **true**, so today's publisher works against it in any deploy order). `false` skips the every-transcript-page purge that only a roster change needs. Both call shapes also `revalidateTag(…, "max")` the search-corpus and sitemap tags so a publish is searchable/listed immediately.

**Acceptance Criteria:**
- [x] Homepage: 1 SQL statement cold, 0 on repeat requests (measured with Prisma query logging against the real DB)
- [x] `sitemap.xml`: 5 statements cold (was 1 + 2 per city on *every* request), 0 on repeat
- [x] Search: the first query fetches the corpus (3 statements); nine further distinct queries incl. a repeat cost 0; hit counts stable across cached/uncached
- [x] `/api/revalidate`: 401 without the key; `include_transcripts:false` purges only the city + topics pages and reports `transcripts_purged:false`; flag absent purges every transcript page (60 paths for Fort Collins); tags refreshed once, then 0 statements
- [x] `scripts/validate/cache-boundary-check` gate: matcher agrees with a frozen copy of the pre-refactor loop on 11 queries, both cached shapes survive the JSON round trip; 5 mutations of the code each caught
- [x] `tsc`, `eslint`, `next build`, roster check all pass (`routes-not-found-check` needs the Python `playwright` package, not installed in this environment — unrelated)
- [ ] Follow-up (deliberately not done): `topics/[slug]` `revalidate = 3600` → `false`. Unsafe without an invalidation trigger — the scrape path writes preview-phase `InterestAreaMeetingStatus` rows straight to Neon with no revalidation. Traffic-bounded cost, so low value.
- [ ] Follow-up (manual, no compute benefit measured): set `CRON_SECRET` in Vercel and delete `.github/workflows/publish-scheduled.yml`; the duplicate crons already fire in the same 12:55–13:15 UTC cluster, so they share one wake.

### FEAT-ADMIN-DIGEST-SUBSCRIBER-SUMMARY-001 — Weekly subscriber-count summary in the admin digest

**Status:** ✅ Done

**As an** admin,
**I want** a once-a-week summary of active subscription counts per city/topic
and how they changed since last week,
**so that** I can gauge growth/attrition without querying the database
directly, and without any subscriber PII appearing in the email.

**Design:**
- Appended to the existing daily `sendDueAdminDigest()` (`app/lib/adminDigest.ts`)
  as one more `DigestGroup`, gated to fire only once every 7 days — not a
  separate cron route, since the admin digest already runs daily and the
  weekly cadence is purely a "should this section be included today" check.
- Cadence state: a new nullable `AdminDigestState.subscriberSummarySentAt`
  singleton row (mirrors the existing single-purpose-marker pattern used by
  `Meeting.staleAgendaNotifiedAt` — a small dedicated field/table rather than
  parsing digest history). Section included when
  `now - subscriberSummarySentAt >= 7 days` (or never sent).
- **Counts only, zero PII**: `Subscription.status = "ACTIVE"` grouped by
  `cityId` (city subscriptions) and by `interestAreaId` (topic
  subscriptions) via `groupBy`/`_count` — no `Subscriber.email` or any other
  per-person field is read for this feature.
- **Weekly change**, without a new snapshot table: for the same trailing
  7-day window, count `Subscription` rows with `confirmedAt >= weekAgo` as
  new, and rows with `unsubscribedAt >= weekAgo` as lost, per group; net
  delta = new − lost. Rendered as `+2` / `−1` / `±0` next to each count.
- One compact section, one row per city and one row per topic — e.g.
  `Monterey Park: 41 subscribers (+2 this week)` /
  `Bike Lanes · Monterey Park: 9 (+1)`. Cities/topics with zero active
  subscriptions and zero change are omitted, keeping it short even as the
  subscriber base grows.

**Acceptance Criteria:**
- [x] New `AdminDigestState` singleton (migration
      `20260827180000_add_admin_digest_state`) with
      `subscriberSummarySentAt DateTime?`.
- [x] New `buildSubscriberSummaryGroup(now)` in `app/lib/adminDigest.ts` —
      returns `DigestGroup | null` (null when not due this week, or when
      there is nothing to report).
- [x] `sendDueAdminDigest()` appends the group when due, and — independent
      of whether any other alerts/stale-agenda items exist that day —
      stamps `subscriberSummarySentAt = now` once actually sent, only after
      a real digest went out (mirrors the existing stale-agenda/Alert
      stamping rationale: same snapshot regardless of per-admin send
      failures). Does not block on `pending.length === 0`, matching the
      existing stale-agenda check.
- [x] No `Subscriber.email` (or any other subscriber-identifying field) is
      queried or rendered anywhere in this feature — the entire code path
      is `groupBy`/`_count` against `Subscription`, plus `City`/`InterestArea`
      name lookups for display labels; confirmed by grep.
- [x] Zero-count/zero-change groups are omitted from the section (a
      city/topic only appears when it has active subscribers or nonzero
      weekly new/lost activity).
- [x] `npx tsc --noEmit` and `npm run lint` clean; `npm run build` succeeds.
- [x] Verified against local Postgres (Docker `ccc-postgres`, via
      `prisma.config.docker.ts`/`.env.docker` — `db:push:local`) with
      seeded `Subscription` rows spanning both sides of the 7-day boundary:
      3 city subs (2 >7d old, 1 confirmed 2 days ago) + 1 unsubscribed 3
      days ago produced the correct `±0` net delta against the pre-existing
      baseline; 1 topic sub confirmed yesterday produced `+1`. Also
      confirmed the weekly-cadence gate: stamping
      `subscriberSummarySentAt = now` then rebuilding returns `null`, reset
      afterward. Verification script was temporary (deleted after use, per
      this repo not having a persistent script-retention convention like
      the transcriber repo's).

**Notes:** background/context from the user: "no PII, just counts of
subscriptions per city/topic, and any changes that week e.g. +2
subscribers" — deliberately concise per that instruction, one section, not
a full analytics breakdown. This repo requires a branch + PR (not
direct-to-main) per its own convention — shipped on
`feat/admin-digest-subscriber-summary`.

**Incident during implementation:** `npx prisma migrate deploy` was run
once without an explicit `DATABASE_URL` override; `prisma.config.ts` loads
`.env` (not `.env.local`), whose `DATABASE_URL`/`DIRECT_URL` point at
production Neon — so that command applied the `AdminDigestState`
`CREATE TABLE` migration to production before any of this story's app code
existed. Confirmed the table landed empty (0 rows) and no other table was
touched. Flagged to the user immediately; their call was to leave it
(additive, harmless) rather than roll back. All subsequent schema/data work
for this story used `prisma.config.docker.ts` explicitly, which correctly
scopes to local Postgres via `.env.docker`.

---

### FIX-STALE-SITE-URL-DOMAIN-001 — Fix stale domain links + the "agenda fetch looks stuck" digest alert

**Status:** ✅ Done

**As an** admin, **I want** digest emails to link to the current domain and
report agenda problems accurately and only once, **so that** I can trust and
act on what the digest tells me.

User forwarded a daily admin digest reporting two problems: an email link to
`transcripts.ayoshitake.com` instead of the current domain, and a repeated
"⚠️ Agenda fetch looks stuck" alert for a Fort Collins meeting. Full
investigation and root cause at
`/Users/bob/.claude/plans/i-want-to-flag-linear-river.md` (shared with the
companion `city-council-transcriber` story
`FIX-AGENDA-ITEMS-NEVER-EXTRACTED-001`, which does the actual scraper-side
fix this alert was correctly complaining about).

**Domain links:** `getSiteUrl()` (`app/lib/email.ts`) throws when
`NEXT_PUBLIC_SITE_URL` is unset, and emails are sending — so the var isn't
missing, it's **set to the old domain in production**. Confirmed
independently live: `robots.txt`/`sitemap.xml` both emitted
`transcripts.ayoshitake.com`. The actual fix is a Vercel env var change +
redeploy (`NEXT_PUBLIC_*` is build-time inlined), not code — flagged to the
user, not applied here. Fixed the three hardcoded legacy-domain fallbacks
that would silently resurrect the old host if the env var were ever cleared
(`app/robots.ts`, `app/sitemap.ts`, `app/transcripts/[...slug]/page.tsx`'s
`SUMMARY_REQUEST_EMAIL`), centralized into new `app/lib/siteUrl.ts`.

**Digest alert:** `findStaleAgendaMeetings()` (`app/lib/adminDigest.ts`)
flags SCHEDULED meetings with `agendaLastFetchedAt` set but zero
`AgendaItemVersion`/`MeetingDocument` rows. Its stated diagnosis ("likely a
silently-failed or misrouted fetch") was wrong — confirmed live against prod
Neon that **all 53 Fort Collins and all 84 Seattle meetings** were zero-yield
(a city-wide scraper gap, now fixed in `city-council-transcriber`), not a
one-off failure. Its underlying complaint was right, though, so this story
does NOT suppress the check — it corrects the message and adds dedupe/
re-escalation so a genuine future recurrence is reported once, not every
day it sits in the 3-day lookahead window.

**Corrected a stale claim**: `FIX-MP-SAMEDAY-MEETING-COLLISION-001` states
this check "correctly flags 3 real Seattle zero-yield meetings," framing
them as validating true positives. All 84 Seattle meetings were zero-yield
at the time — those 3 were this same structural gap, only visible because
they fell inside the lookahead window, not evidence the check was already
working correctly.

**Acceptance Criteria:**

- [x] `app/robots.ts`, `app/sitemap.ts`, `app/transcripts/[...slug]/page.tsx`
      use a shared `FALLBACK_SITE_URL`/`FALLBACK_ADMIN_EMAIL`
      (`app/lib/siteUrl.ts`) pointing at `counciloris.com`, not the retired
      `transcripts.ayoshitake.com`
- [x] Digest alert text states the observed fact (agenda source scraped, no
      items/documents extracted) without asserting a cause it can't confirm
- [x] New `Meeting.staleAgendaNotifiedAt` column + migration
      (`20260824194129_add_meeting_stale_agenda_notified_at`) — deliberately
      NOT routed through the subscriber-facing `Alert`/`AlertStatus` table
      (which includes `PUBLISHED`); an internal admin diagnostic must never
      reach a real subscriber
- [x] `selectStaleAgendaMeetingsToNotify()`: suppress a meeting already
      flagged once unless it's now within 24h of happening (re-escalation
      window for a genuinely still-broken agenda), mirroring
      `createMeetingUpdateAlert`'s dedupe rationale
- [x] `tsc --noEmit`, `npm run lint`, `npm run build` all clean; build
      confirmed to still succeed with no database reachable (this repo's
      established convention — `generateStaticParams() => []` + ISR, see
      `FIX-NEON-EGRESS-*`), previously-static routes (`/_not-found`,
      `/icon.svg`, `/apple-icon.png`, `/robots.txt`) unchanged
- [x] `findStaleAgendaMeetings()` wraps its query in try/catch, degrading
      to "no stale-agenda items this run" (logged, non-fatal) if the
      migration below hasn't been applied yet — added after review: without
      this, deploying this PR before the migration runs would make the
      unknown-column error kill the *entire* digest send (including real
      Alert-backed items), not just the stale-agenda section. This repo has
      hit exactly this failure mode before: the `add_roster_member`
      migration (PR #19) shipped un-applied and 500'd every transcript page
      until noticed (documented in `city-council-transcriber/prd.md`'s
      `FIX-AUTODL-CROSS-SOURCE-DUP-001`) — this guard exists specifically so
      that can't repeat.
- [ ] **Deployment step, not done here**: `npx prisma migrate deploy`
      against prod Neon — confirmed live that the column does not exist in
      prod yet (a read-only query against it failed as expected; the guard
      above means this is now a degrade, not an outage, if merged first
      anyway, but the migration should still run promptly so the feature
      actually works). Also: set `NEXT_PUBLIC_SITE_URL` to the current
      domain in Vercel and redeploy (the actual link fix); update the
      `PROD_SITE_URL` GitHub Actions repo variable; update
      `city-council-transcriber/.env`'s `SITE_URL_PROD`. None of these are
      code changes and were not applied unilaterally — outward-facing
      production changes flagged to the user.
- [ ] This repo has no test runner beyond typecheck/lint
      (`npm run test:quick`); the query logic was instead verified by direct
      read-only execution against prod Neon (same result as the
      investigation: 1 stale candidate, Fort Collins 2026-08-25) rather than
      a mocked unit test
- [ ] **Caveat on the "alert goes to zero" verification**: Municode's
      `fetch_for_meeting()` only (re-)writes `agenda.json` when it doesn't
      already exist (or `force=True`). If production's
      `storage/fort-collins/2026-08-25/.../agenda.json` already exists from
      before the companion fix, the new parser won't run for that specific
      meeting on its normal cadence, and `findStaleAgendaMeetings()` will
      keep returning that one row until either it naturally re-scrapes past
      that gate or someone forces a re-fetch. A non-zero result for that one
      meeting isn't automatically evidence the fix is broken — check whether
      that meeting's `agenda.json` predates the fix before concluding that.

### US-LOCALDB-001 — Local Postgres for development

**Status:** ✅ Done

**As a** developer working on the frontend
**I want** to run the app against a local Postgres instance
**So that** I can develop and run migrations/seeds without depending on a hosted Neon database.

**Acceptance Criteria:**

- [x] `docker-compose.yml` provisions a local Postgres 16 instance with a named volume for persistence
- [x] `.env.example` documents both the Neon (production) and local Docker connection strings
- [x] A working `.env` is present locally pointing `DATABASE_URL` and `DIRECT_URL` at the Docker instance (gitignored)
- [x] `npm run db:push` and `npm run db:seed` succeed against the local DB
- [x] `npm run dev` serves pages backed by the local DB
- [x] README documents the local-Postgres workflow (start container, push schema, seed, run)

**Notes:**

- Schema uses Postgres-specific types (`@db.VarChar`, `@db.Text`, `Json`), so SQLite is not viable without invasive schema changes — local Postgres preserves prod parity.
- The Neon adapter (`@prisma/adapter-neon`) is installed but not wired into `app/lib/prisma.ts`, so no client-side branching is required for local dev.

---

### FIX-ALERT-AGEGATE-NULLMEETING-001 — Age-gate interest-area alerts with no meetingId

**Status:** ✅ Done (AC-1.4 not done — no existing unit test suite for alerts.ts to extend)

**As a** subscriber
**I want** to not receive alert emails about meetings from years ago
**So that** my inbox reflects what's actually new, not old data being reprocessed

Root cause: `isAlertMeetingTooOldForSubscribers` (`app/lib/alerts.ts:419-426`) returns `false` (i.e. "not too old, send it") whenever `alert.meetingId` is null. Postmeeting `INTEREST_AREA_UPDATED` alerts are created with `meetingId: undefined` (`app/lib/alerts.ts:225-232`), so they never go through the 30-day age gate that `MEETING_UPDATED`/`MEETING_UPCOMING` alerts already respect (`app/lib/publish.ts:104-110`). When the transcriber backfills/reprocesses an old meeting and that updates an InterestArea's `statusSummary` rollup, the resulting subscriber email is sent regardless of age.

**Acceptance Criteria:**
- [x] AC-1.1: `isAlertMeetingTooOldForSubscribers` (or its caller) resolves a representative meeting date for interest-area alerts (e.g. via the area's most-recently-discussed meeting) instead of short-circuiting on null `meetingId`.
- [x] AC-1.2: A postmeeting `INTEREST_AREA_UPDATED` alert whose underlying meeting is older than the existing age cutoff is auto-canceled the same way `MEETING_UPDATED`/`MEETING_UPCOMING` alerts already are.
- [x] AC-1.3: Preview-phase interest-area alerts (which always have a `meetingId`) are unaffected — this only closes the null-meetingId gap.
- [ ] AC-1.4: Not done — repo has no existing unit test suite for `alerts.ts` (only `tests/e2e`) to extend; flagged as a gap, not silently skipped.

---

### FEAT-ADMIN-DIGEST-ALWAYS-001 — Route all automated admin alerts through the daily digest only

**Status:** ✅ Done

**As an** admin reviewing meeting content
**I want** at most one admin email per day
**So that** reprocessing/backfill of old meetings doesn't spam my inbox with individual emails

Today most admin alerts are created `DRAFTED` and swept once daily by the `/api/cron/admin-digest` route (`app/lib/adminDigest.ts`, 12:55 UTC) — this part already works. But three call sites bypass the digest and email admins instantly: `app/actions/updateMeetingTitle.ts:36`, `app/api/admin/upcoming-alert/route.ts:89` (when `agenda_available`), and `app/api/admin/interest-area-alert/route.ts:84` (preview phase). The upcoming-alert and interest-area-alert paths are automated (triggered by the transcriber pipeline), so any volume of qualifying events becomes that many separate instant admin emails on top of the daily digest.

**Acceptance Criteria:**
- [x] AC-2.1: `app/api/admin/upcoming-alert/route.ts` and `app/api/admin/interest-area-alert/route.ts` (preview phase) no longer call `sendAlertToAdmins` inline — alerts are left `DRAFTED`/`PUBLISHED` and picked up by the existing admin-digest cron.
- [x] AC-2.2: `app/actions/updateMeetingTitle.ts`'s instant admin send is left as-is (it's a manual, user-initiated one-off action, not an automated/recurring trigger) — confirmed this is the only justified exception.
- [x] AC-2.3: Subscriber-facing instant sends (`publishAlertToSubscribers` for preview-phase/time-sensitive content) are unaffected — this story only changes admin fan-out timing.
- [ ] AC-2.4: Not verified end-to-end against a live cron run (no test DB/queue harness available in this session) — verified by code inspection + typecheck instead. **Important fix discovered along the way**: `publishAlertToSubscribers` unconditionally sets `Alert.status = PUBLISHED`, so once the instant admin send was removed, `sendDueAdminDigest`'s original `status: "DRAFTED"` filter would have silently never picked these alerts up — admins would get *zero* notification instead of a batched one. Fixed by widening the digest query to `status: { not: "CANCELED" }` and making the post-bundle status update conditional (only a still-`DRAFTED` alert flips to `SENT_TO_ADMINS`; an already-`PUBLISHED` one just gets `sentToAdminsAt` stamped, so the scheduled drain never re-publishes it to subscribers a second time).

**Notes:** a daily digest fixes email *count* but not necessarily *volume* — if a backfill touches 200 old meetings in one day, admins still get one email with 200 rows. Combined with FIX-ALERT-DEDUP-001 below, repeat rows across multiple days for the same unchanged meeting should stop.

**Follow-up fix (2026-07-17):** a post-merge code review found `createMeetingUpcomingAlert` (`app/lib/alerts.ts`) has no dedup at all — by design, each call creates a fresh alert (a no-agenda placeholder and the later real agenda-backed alert are deliberately distinct content, not a repeat of the same thing). But nothing ever resolved the earlier placeholder once superseded: a no-agenda alert that already reached `SENT_TO_ADMINS` via the daily digest stayed there permanently (its `scheduledFor` is always null for this alert type, so the scheduled drain never touches it either) — harmless (no incorrect email), but an unbounded accumulation of dead rows. Fixed by canceling any earlier non-terminal (`DRAFTED`/`SENT_TO_ADMINS`) `MEETING_UPCOMING` alert for the same meeting before creating the new one. Verified by typecheck + code inspection only — same test-coverage gap as the rest of `alerts.ts` (no unit test suite to extend), and the live write-path test against prod that would have exercised this was blocked by Claude Code's own auto-mode safety classifier (creating/mutating real `Alert` rows), same as the earlier age-gate/digest test attempt — not retried without fresh authorization.

---

### FIX-ALERT-DEDUP-001 — Dedup repeat createMeetingUpdateAlert calls per meeting

**Status:** ✅ Done (AC-3.3 not done — no existing unit test suite for alerts.ts to extend)

**As an** admin
**I want** a given meeting's update alert to appear once, not once per reprocessing run
**So that** old meetings caught in a transcriber backfill don't resurface in my digest day after day

Root cause: `createMeetingUpdateAlert()` (`app/lib/alerts.ts:120-139`) has no idempotency/dedup check — every call (including repeat publish/backfill calls for a meeting whose content hasn't materially changed) creates a fresh `DRAFTED` `Alert` row. Since `FEAT-ADMIN-DIGEST-ALWAYS-001` sweeps all un-actioned `DRAFTED` alerts daily, a meeting reprocessed on multiple different days produces a new alert — and a new digest row — each time.

**Acceptance Criteria:**
- [x] AC-3.1: `createMeetingUpdateAlert` checks for an existing not-yet-terminal (`DRAFTED` *or* `SENT_TO_ADMINS`) alert for the same `meetingId`+`type` with equivalent content before creating a new one; if found and content is unchanged, no new alert is created.
- [x] AC-3.2: A genuine content change (e.g. a corrected summary) for the same meeting still produces an updated alert (content overwritten in place, reset to `DRAFTED` so admins re-review before it can drain) — this is dedup, not suppression of real updates.
- [ ] AC-3.3: Not done — no existing unit test suite for `alerts.ts` to extend; verified by code inspection + typecheck only.

**Follow-up fix (2026-07-17):** original dedup only matched `status: "DRAFTED"`. A code review after shipping caught a real gap: once the admin digest sweeps an alert to `SENT_TO_ADMINS` (in flight, waiting on its `scheduledFor` drain), it no longer matched the dedup query — a reprocessing run before that drain fired would create a second, brand-new alert for the same meeting, and **both would eventually drain to subscribers independently, double-sending the same meeting update.** Widened the dedup query to `status: { in: ["DRAFTED", "SENT_TO_ADMINS"] }`; a genuine content change on an already-`SENT_TO_ADMINS` alert now resets it to `DRAFTED`/clears `sentToAdminsAt` so it goes through admin review again rather than silently updating an alert admins already reviewed. Shipped as PR (see git history) rather than amending the original merged commit.

---

### FEAT-EMAIL-UPCOMING-NOAGENDA-001 — Collapse redundant no-agenda copy in UpcomingMeeting email

**Status:** ✅ Done

**As a** subscriber
**I want** the "upcoming meeting" email to be short when there's nothing to say yet
**So that** I'm not reading the same city/title/date restated three times with no new information

`emails/UpcomingMeeting.tsx` has no conditional logic — it always renders the header, "Quick take", and "Full picture" sections, each restating city/title/date. The route that calls it (`app/api/admin/upcoming-alert/route.ts`) already receives an `agenda_available` boolean but never threads it through to the email.

**Acceptance Criteria:**
- [x] AC-4.1: `agenda_available` is threaded from `app/api/admin/upcoming-alert/route.ts` → `MeetingUpcomingContent` → `sendUpcomingMeetingEmail` → `emails/UpcomingMeeting.tsx` props (`agendaAvailable`, defaults to `true`).
- [x] AC-4.2: When `agendaAvailable` is false, the "Full picture" section is skipped entirely — no restating city/title/date a third time.
- [x] AC-4.3: When an agenda exists (`agendaAvailable` true/default), the email is unchanged from today's behavior.
- [x] AC-4.4: Verified with `@react-email/render` (plain-text mode) for both cases: the no-agenda render dropped the "Full picture" section entirely (376 vs. 348 chars for a *longer* real-agenda body/shorter placeholder text — the meaningful check was confirming the section itself disappeared, not raw length).

---

### FEAT-MEETINGCARD-STATUS-CTA-001 — Gate "View summary & transcript" CTA on meeting status

**Status:** ✅ Done

**As a** site visitor browsing a city's meeting list
**I want** upcoming/unpublished meetings to look different from published ones
**So that** I don't click into a "summary & transcript" link that doesn't exist yet

`app/components/MeetingCard.tsx:42-44` renders the "View summary & transcript" link unconditionally, even though `meeting.status` (`SCHEDULED`/`OCCURRED`/`PUBLISHED`/`CANCELED`, `prisma/schema.prisma:52-57`) is already present on every meeting reaching the component via `getMeetingsForCity` → `MeetingFilter` → `MeetingCard`.

**Acceptance Criteria:**
- [x] AC-5.1: When `meeting.status !== "PUBLISHED"`, the card shows the meeting date and a status badge ("Upcoming meeting" / "Transcript pending" / "Canceled") instead of the "View summary & transcript" CTA.
- [x] AC-5.2: `PUBLISHED` meetings are unaffected — same CTA as today.
- [x] AC-5.3: Matches the existing "Meeting held — transcript pending" language/style already used on the detail page for consistency (shortened to "Transcript pending" to fit the card's compact badge).
- [x] AC-5.4: Verified visually against `wa/seattle` (has a real `SCHEDULED` meeting) in a running dev server — confirmed exactly one "Upcoming meeting" badge rendered and zero misleading "View summary & transcript" links for that meeting.

---

### FEAT-MEETINGFILTER-STATUS-001 — Add status/upcoming filter to city meeting list

**Status:** ✅ Done (client-side scope; server-side + URL-sync deferred)

**As a** site visitor viewing a city with a long meeting history (e.g. Seattle)
**I want** to filter the list to just upcoming meetings, or hide ones without a transcript yet
**So that** I don't have to scroll past dozens of not-yet-transcribed meetings to find what I want

`app/components/MeetingFilter.tsx` already had client-side text search and newest/oldest sort, with an inline comment noting client-side filtering doesn't scale and should move server-side for larger cities — Seattle's volume has now hit that point.

**Acceptance Criteria:**
- [x] AC-6.1: Adds a status filter ("All meetings" / "Published only" / "Upcoming" / "Awaiting transcript") using the existing `meeting.status` field, alongside the existing search/sort controls.
- [ ] AC-6.2: Deferred — filtering still happens client-side over the already-fetched full list. Worth revisiting if Seattle-scale cities' initial page-load payload becomes the bottleneck (separate from filter UX, which this story addresses).
- [ ] AC-6.3: Deferred — filter state is local component state, not synced to the URL. Would need a Suspense boundary around `useSearchParams` in the parent page; scoped out to keep this change minimal until bookmarkable filtered views are actually requested.
- [x] AC-6.4: Verified against Seattle's city page in a running dev server — confirmed the status `<select>` renders and a `SCHEDULED` meeting no longer shows the misleading "View summary & transcript" CTA (see FEAT-MEETINGCARD-STATUS-CTA-001).

---

## Backlog: Aaron's Fort Collins review (2026-09-08 session)

Aaron reviewed the site as a Fort Collins resident. His three headline complaints each had a concrete, verified root cause rather than being vague dissatisfaction: (1) subscriber recap emails for past meetings are never created for any meeting first seen as an upcoming stub — confirmed both in code and on disk against the Fort Collins archive; (2) Fort Collins has zero curated interest areas configured, so the topics page and any "hot topics" surface are empty by construction, even though the underlying `InterestArea` rollup machinery works (Monterey Park has it populated); (3) city/topic search is a client-side literal-substring match with no normalization, highlighting, or match context, and can't see summary items or topic content at all. Full session notes and exploration are in the planning transcript; stories below carry the essential file:line evidence. Phases are ordered by dependency/value, not by the existing Phase 4–6 numbering below (unrelated backlog, left as-is).

### Phase 1 — Email gap and confirmed bugs

#### FIX-RECAP-ALERTS-NEVER-CREATED-001 — Past-meeting recap alerts are never created for stub-seeded meetings

**Status:** ✅ Complete (2026-09-08) — implemented and closed entirely in `city-council-transcriber` (Python/Neon side). See that repo's `CHANGELOG.md` / `prd.md` for the full story, tests, and commits (`4e77aa0`, `c18b4f0`, `cee936e`). No changes were needed in this repo.

**Repo:** `city-council-transcriber` (Python), with a backfill decision touching Neon.

**As a** subscriber to a city's updates
**I want** an email recap when a meeting I already knew about actually happens and gets published
**So that** I know what the council decided, not just that a meeting was upcoming

Root cause, verified in code: recap notification (`_notify_admins_of_new_meeting` → `POST /api/publish-to-admins`) fires in `src/publish.py:1259-1281` unconditionally when `created` is true, and only if `notify_updates` when false. `notify_updates` defaults to `False` at every call site (`src/publish.py:949`, `:1499`, `webapp/routes/ai.py:2604`, `:2746-2754`). `created` comes from `(xmax = 0) AS inserted` on an `ON CONFLICT (slug)` upsert (`src/neon_writer.py:1772`). The upcoming scraper already inserts a `status='SCHEDULED'` stub on the same slug (`_upsert_stub_meeting_row`, `src/neon_writer.py:1251-1298`), so the later post-transcription publish always hits the conflict branch, returns `created=False`, and — with `notify_updates` false — never creates a `MEETING_UPDATED` Alert.

**Confirmed on disk**, not just from code: both notify paths write `emailed.json` via `_write_email_marker`/`_merge_marker` (`src/publish.py:633`). Across the Fort Collins archive (`/Volumes/TOSHIBA EXT/city-council-transcriber-storage/fort-collins/`), the last `emailed.json` is dated **2026-07-28**; every meeting from **2026-08-11** onward has none, and the meetings carrying `upcoming_alert_sent.json` (i.e. stub-seeded) are exactly the ones missing a recap marker — the predicted fingerprint, dating the regression to early August 2026.

**Acceptance Criteria:**
- [x] AC-0: The on-disk evidence above is restated here so the root cause isn't re-litigated before the fix.
- [x] AC-1: `_upsert_meeting` (`src/neon_writer.py:1592-1780`) returns enough state to distinguish "first real publish" from "re-publish of an already-announced meeting" (e.g. also returns the prior `status`).
- [x] AC-2: `src/publish.py:1259-1281` notifies on first-real-publish regardless of `created`; `notify_updates` continues to gate re-publishes only. (Also fixed the identical bug independently found in `webapp/routes/ai.py`'s `/api/publish` route.)
- [x] AC-3 (redefined): a literal dry-run can't validate this — `write_meeting()`'s dry-run path never opens a DB connection, so it can't read prior status. Validated instead via read-only queries against `DATABASE_URL_PROD` (see AC-5).
- [x] AC-4: Backfill decision made — **user decided (2026-09-08): do nothing retroactively (option c).** The real scope (AC-5) turned out much larger than "Fort Collins, 2026-08-11 onward": 160 already-published meetings across all 4 cities have never had a recap alert, most predating this fix by months (fort-collins back to 2025-07-15, monterey-park back to 2023-07-05), and none of that is recoverable by the code fix alone (every one of those rows already reads `status='PUBLISHED'`, so a republish now correctly does not re-notify). Given only 17 of the 160 sit inside the 30-day alert-age window regardless, the user chose to let the fix apply going forward only — no `Alert` backfill, no catch-up digest, no emails sent for the historical 160. Documented in `_should_notify_admins()`'s docstring (`src/publish.py`) so it isn't mistaken for an oversight later. **If the underlying resident complaint ("I can't find past-meeting content") resurfaces, the next lever is this repo's own site-surfacing work (city-page hot topics / past-meeting summaries, see `FEAT-CITY-HOT-TOPICS-001` below), not a mass historical email backfill.**
- [x] AC-5: Prod sanity queries run (read-only, no writes): `Alert` counts by type/status found 70 `MEETING_UPDATED` rows total historically, 50 already `CANCELED` (`canceledBy='system:meeting-too-old'` — confirming the 30-day age-gate is live and active, not theoretical). A join of published `Meeting` rows against `MEETING_UPDATED` `Alert` rows found the 160-meeting/4-city scope described in AC-4 above.
- [x] AC-6: Regression guard — a re-publish of an already-announced meeting does not produce a second alert. Covered by `test_publish_should_notify_admins.py` (pure, ran, passed) and `test_neon_writer_first_real_publish.py` (real-DB, written/reviewed but not run — no Docker in the implementation sandbox; should be run at the next opportunity).

#### FIX-TIMESTAMP-LABEL-EMPTY-001 — Meeting page renders a dangling "at __" with no timestamp

**Status:** ✅ Done

**As a** reader of a meeting summary
**I want** every timestamp reference to show a real time or nothing at all
**So that** I don't see broken-looking prose like "…approved it at " with a blank

User-reported (2026-09-08), reproduced on Fort Collins's Aug 25, 2026 meeting page. Two independent producers in `city-council-transcripts`:
- `app/components/TimestampLink.tsx:65` — `{label ?? formatTime(targetSeconds)}`. `??` does not coalesce `""`, so an empty label renders a clickable but visually empty link. Two feeds supply `""`: `app/transcripts/[...slug]/page.tsx:313-317` splits `ACTION_ITEM` labels on `/\s*-\s*/` and takes `[0]`, yielding `""` for any label starting with a dash; and a stored empty-string `timecodeLabel` survives `?? undefined` at `page.tsx:475` and `:532`.
- `app/components/AnnotatedText.tsx:66-98` — `hasContent = hasTimecode || !!ref.provenance`. When a reference has null seconds, label, and provenance, the whole citation (including its parentheses) renders as nothing while `ref.textBefore` still prints, leaving a dangling lead-in.

**Acceptance Criteria:**
- [x] AC-1: `TimestampLink.tsx:65` treats empty/whitespace labels as absent (`label?.trim() || formatTime(targetSeconds)`). Shipped in #61.
- [x] AC-2: `page.tsx:313-317` never emits an empty label from the dash split. Shipped in #61.
- [x] AC-3: `AnnotatedText` drops the trailing lead-in fragment (or trims a trailing dangling preposition) when `hasContent` is false. Shipped alongside `FIX-ANNOTATEDTEXT-REMAINDER-DUP-001` (same file, same session) as a new shared `stripDanglingLeadIn()` in `app/lib/citations.ts`, used by both `AnnotatedText.tsx` and `annotateTextPlain`. Verified via a standalone reproduction (`"...approved it at "` → `"...approved it"`), not against real data — current backend extraction (`extract_annotated_text`/`extract_annotated_text_from_citations`) never actually produces a reference with seconds/label/provenance *all* absent (both have their own `continue`-and-skip guard for that case), so this is defensive against malformed/legacy `references` data, same posture as the sibling fix.
- [x] AC-4 (redefined): the literal Aug 25, 2026 symptom this AC named ("partnership at  and agreed...", double space) was traced — see #61's commit message — to a *different* mechanism than this component: `Meeting.logline` rendered as bare plain text at `MeetingCard`/city-page/email sites with no way to splice its citation gap back in. That's a distinct bug, fixed separately in `FIX-LOGLINE-CITATION-SPLICE` (PR #63, shipped). This story's own AC-1–AC-3 fixes are in the `AnnotatedText`/`TimestampLink`/`page.tsx` paths actually used on the meeting *detail* page, verified via `npx tsc --noEmit`/`npm run lint`/`npm run build` (all clean) plus the standalone reproductions noted above — a live page load wasn't repeated since the specific reported symptom is confirmed to live in the already-fixed sibling story, not here.

#### FIX-ANNOTATEDTEXT-REMAINDER-DUP-001 — Summary text re-emitted inside a paragraph when a reference is dropped

**Status:** ✅ Done

**As a** reader of a meeting summary
**I want** each sentence to render exactly once
**So that** I don't see the same words twice in one paragraph

`app/components/AnnotatedText.tsx:51-62`: `consumed` sums `textBefore.length` only over refs surviving `isValidRef` (`:17-23`, which checks nothing but `typeof textBefore === "string"`), then `remainder = text.slice(consumed)`. Any dropped/malformed ref under-counts `consumed`, so the remainder re-emits already-rendered text. This may account for some of what read as tier-level duplication (TL;DR/Summary/Timeline, see `FEAT-MEETING-TIER-DEDUP-001` below) — check this bug first before assuming the tiers themselves are the problem.

**Root cause, confirmed:** the length-sum is the *surviving* refs' own lengths after filtering — since each surviving ref's `textBefore` is authored as *its own* individual span (not shifted to account for a dropped neighbor), the sum under-counts by exactly the dropped entry's length, and slicing `text` at that under-counted offset lands mid-span. Reproduced with a minimal 3-citation example (dropped middle entry): old code rendered `" seconded the motion. Remainder text here."`, duplicating `"seconded the motion."` from the citation rendered just above it.

**Scope note, stated plainly:** both current backend extraction functions (`extract_annotated_text`/`extract_annotated_text_from_citations` in `city-council-transcriber/src/summarizer.py`) only add an entry to `references` when its citation was actually located, advancing their own cursor exactly that far — so in normal operation every entry that reaches the frontend already satisfies the "runs-in-JSON" invariant on its own, and the old length-sum was harmless. This fix is a defensive correctness fix against malformed/legacy `references` data, not a fix for a bug reproduced against real production data. It is **not** the root cause of Aaron's TL;DR/Summary repetition complaint — that remains attributed to the tier-design overlap tracked in the parked `FEAT-MEETING-TIER-DEDUP-001` below.

**Fixed:** new `findRefCursor(text, refs)` in `app/lib/citations.ts` — walks `refs` in order, locating each one's `textBefore` via `text.indexOf(ref.textBefore, cursor)` from a running cursor (rather than trusting array order + length), so a gap from any dropped entry self-corrects instead of compounding. Falls back to treating an unfindable chunk as adjacent to the current cursor (best-effort, matching the old behavior for that one ref only) rather than losing track of everything after it. Used by both `AnnotatedText.tsx` (JSX) and `annotateTextPlain` (plain-string, `app/lib/citations.ts`) — the two consumers shared the identical bug, so both needed the same fix.

**Acceptance Criteria:**
- [x] AC-1: `consumed` is derived from the refs actually rendered, or from an explicit cursor advanced during render.
- [x] AC-2: A malformed/dropped ref cannot cause text to render twice — verified via a standalone reproduction (see "Root cause" above). This repo has no test runner configured (no `jest`/`vitest` in `package.json`), so verification is `npx tsc --noEmit` + `npm run lint` + `npm run build` (all clean) plus the reproduction script run directly under `node` (not committed).

**Files Modified:** `app/lib/citations.ts` (new `findRefCursor`, used by `annotateTextPlain`), `app/components/AnnotatedText.tsx` (same fix, JSX path).

#### FEAT-SEARCH-NORMALIZE-HIGHLIGHT-001 — Normalize + highlight city/topic search matches

**Status:** ✅ Done

**As a** site visitor searching a city's meetings or topics
**I want** my query to match regardless of punctuation, and to see why a result matched
**So that** I can trust the search instead of wondering if it's broken

User-reported (2026-09-08): searching "data center" doesn't find "data-center"; results don't highlight the matched text; a match in a field not shown on the card ("Poudre" — the river's name) gives no indication of why that result appeared. Previous state — `app/components/MeetingFilter.tsx:44-51`:
```ts
const haystack = `${m.title} ${m.summary ?? ""} ${m.logline ?? ""}`.toLowerCase();
return haystack.includes(q);
```
`app/components/TopicsFilter.tsx:41-48` was the same design over `name + statusSummary + mostRecentActivity`. No fuzzy matching, no tokenization, no highlighting anywhere.

**Fixed:** new `app/lib/search.ts` — `normalizeForSearch()` folds case and every run of non-alphanumeric characters (hyphens, underscores, punctuation, whitespace) to a single space; `tokenizeQuery()` splits a query into deduped normalized tokens; `matchesAllTokens()` requires every token as a substring somewhere in the normalized haystack (AND semantics, order-free — verified "data center" matches "data-center"/"data  center"/"Data Centers", and "center data" matches "Data Centers" too). `findHighlightRanges()` reuses the same normalized-index → original-index mapping technique built earlier this session for `findRefCursor` (`app/lib/citations.ts`) and the transcriber's whitespace-anchor fallback, so a match found in normalized space (where "data-center" and "data center" look identical) highlights the correct characters in the real, differently-punctuated, unmodified text. New `HighlightedText.tsx` renders any string with `<mark>` around matched ranges — no client-only hooks, safe from a server or client component alike; `tokens` defaults to `[]` so every call site that doesn't pass it renders unchanged.

`MeetingFilter`/`TopicsFilter` both switched their filter predicate from the old `haystack.includes(q)` to `matchesAllTokens`, and now pass `tokens` down to `MeetingCard`/inline card JSX for highlighting. **Correctness trap caught before it shipped** (flagged by review): `MeetingCard` displays `annotateTextPlain(meeting.logline, meeting.tldrReferences)` — the citation-spliced string — not the raw `logline` field `MeetingFilter` matches against. Highlight ranges are computed against the *displayed* string (`displayText`, built once and reused for both rendering and AC-3's snippet check), not the raw field — computing against the raw field and applying to the spliced one would highlight the wrong character offsets once a citation is inserted, the same class of bug as `FIX-ANNOTATEDTEXT-REMAINDER-DUP-001` earlier this session.

AC-3: `MeetingCard` shows title + (logline OR summary, never both) — so `summary` is the one field that can hold a match invisibly when `logline` is present. Rather than trying to attribute which token matched which field (ambiguous when tokens are split across fields), the check is: if `${title} ${displayText}` combined doesn't already satisfy every token — and it's guaranteed the *full* combined haystack does, since `MeetingFilter` only renders matching cards — the match must be hiding in `summary` alone. `buildMatchSnippet()` then excerpts ~50 chars around the first match, with ellipsis, rendered highlighted under a "Matches in summary: …" line. `TopicsFilter`'s three searched fields (`name`/`statusSummary`/`mostRecentActivity`) are all already visible on its card, so no AC-3 case applies there — highlighting alone (AC-2) covers it.

**Acceptance Criteria:**
- [x] AC-1: Shared normalization + matching util (`app/lib/search.ts`), used by both `MeetingFilter` and `TopicsFilter`. Verified via a standalone reproduction script (not committed, no test runner in this repo) covering the exact cases named in this AC, plus a negative case and a highlight-range-across-a-hyphen mapping check.
- [x] AC-2: Matched terms visibly highlighted (`HighlightedText.tsx`, used in `MeetingCard.tsx` and `TopicsFilter.tsx`).
- [x] AC-3: A hidden-field match shows a short excerpt (`MeetingCard.tsx`'s `hiddenSummaryMatch`).
- [x] AC-4: No fuzzy/trigram matching added — exact substring per normalized token, as scoped.

**Files Modified:** `app/lib/search.ts` (new), `app/components/HighlightedText.tsx` (new), `app/components/MeetingFilter.tsx`, `app/components/MeetingCard.tsx`, `app/components/TopicsFilter.tsx`.

#### FEAT-SEARCH-SERVERSIDE-SURFACE-001 — Expand search to summary items/topics, move server-side

**Status:** ✅ Done

**As a** site visitor
**I want** search to see key decisions and action items, not just the title/summary/logline blurb
**So that** a topic discussed in the meeting but not mentioned in the blurb still turns up

User-reported (2026-09-08): "data centers doesn't show up in action items, key decisions, or [reference section]" for the Aug 26 meeting. `MEETING_CARD_SELECT` (`app/lib/cityData.ts:165-172`) fetches only `slug, status, date, title, logline, summary` — `MeetingSummaryItem`, `TopicSummary`, and `InterestArea` content are never fetched onto the city page, so they're unsearchable there. Depends on `FEAT-SEARCH-NORMALIZE-HIGHLIGHT-001` shipping first (same matching semantics, larger surface).

**AC-3's migration decision, resolved before building anything:** brought to the user rather than picked unilaterally, since it changes real architecture. Checked the actual data first: 381 meetings, ~9K `MeetingSummaryItem`/`TopicSummary` rows total (2026-09-09) — tiny. Both original candidates (Postgres FTS, `pg_trgm`) would have introduced matching semantics different from what's already shipped: FTS's stemming/stopword removal, `pg_trgm`'s fuzzy/similarity matching (which `FEAT-SEARCH-NORMALIZE-HIGHLIGHT-001`'s own AC-4 explicitly ruled out — "no fuzzy/trigram matching... exact substring per normalized token"). **Chose instead: no new extension, no migration.** A server-side function (`searchMeetingsForCity` in `cityData.ts`) reuses `app/lib/search.ts`'s existing normalize/match/snippet functions verbatim against a broader Prisma-fetched surface, called via a Server Action (`app/actions/searchMeetings.ts`) — zero semantic drift by construction, since it's the same code, not a reimplementation. Documented as a deliberate scale tradeoff, with an explicit revisit trigger (a second city at Seattle's row-count, or profiled latency), rather than building FTS/`pg_trgm` infra ahead of any real need for it.

**AC-4's Suspense fallback got real content, not a spinner.** `app/[state]/[city]` is cached indefinitely (`revalidate = false`), so whatever the Suspense fallback renders is literally what ships in that cached HTML until a visitor's browser hydrates `MeetingFilter` — not a brief build-time-only placeholder. Rather than a loading skeleton, the fallback (`MeetingListFallback`) server-renders the same meetings, newest-first, with no search/sort/status controls — the page's core content stays present and functional without JS, and static rendering (`next build`'s `●` marker) is unaffected — verified in the build output.

**Verified against real data — the real function, and the real browser round trip, not just a mirror and a type-check.** First ran `searchMeetingsForCity` itself directly (via `tsx`) against production Neon data: `"data centers"` against Fort Collins surfaces a second meeting (`2026-02-10/city-council-work-session`) the old title/summary/logline-only search missed entirely — a real instance of exactly the gap this story exists to close. Then exercised the actual browser path end-to-end (Playwright against a real `next dev` + Neon): typing a query updates the URL via the server action and renders the "Matches in Key Decisions: …" snippet live; loading `?q=housing` directly seeds the input from the URL; typing over a real (non-`replace`) prior navigation and pressing Back correctly reverts both the URL *and* the input/results together, not just the address bar — a real desync risk in the debounce/URL-sync effects, fixed (`lastSyncedQRef`) and confirmed fixed, not just reasoned about.

**Known limitation, found via the same real-data check, not fixed — inherited, not introduced.** That `2026-02-10` match is a genuine instance of `FEAT-SEARCH-NORMALIZE-HIGHLIGHT-001`'s own accepted tradeoff (AND-per-token, "any order, anywhere," not phrase matching) surfacing more visibly now that there's more searchable text to scatter across: "data" only appears in that meeting's summary ("data transparency," an unrelated public-comment concern) and "centers" only appears in one unrelated action item ("neighborhood centers," an economic-development wording tweak) — not "data centers" as a phrase or topic anywhere in the meeting. Checked whether scoping the AND-check to one field-pair at a time (visible haystack + one extra fragment, never two unrelated extra fragments together) would fix this — it wouldn't: the visible haystack alone already contributes one of the two tokens, so even the narrowest reasonable scoping still combines them. This is the same tradeoff already accepted for `summary`'s own free-form prose, just more likely to fire once decisions/actions/topics multiply the number of independent fragments a query's tokens can scatter across. Not fixed here — phrase-adjacency or proximity scoring would be a real design change to an already-shipped, deliberate choice, not a bug in this story's code. Flagged for the user's call if it becomes a real nuisance in practice.

**Acceptance Criteria:**
- [x] AC-1: Searchable surface includes `MeetingSummaryItem` text (key decisions, action items, timeline bullets) and `TopicSummary` titles/key points.
- [x] AC-2: Matching moves server-side (`searchMeetingsForCity`, called via `app/actions/searchMeetings.ts`) — closes AC-6.2 above and the in-code note at `MeetingFilter.tsx:17-22`. The broader surface (key decisions/action items/timeline/topics) is fetched and matched entirely server-side and never reaches the client payload; the pre-existing `summary`/`logline` fields are unchanged (still fetched for card display regardless of search, as before — not new cost).
- [x] AC-3: Server-side matching reproduces the exact token-AND/punctuation-folding semantics from `FEAT-SEARCH-NORMALIZE-HIGHLIGHT-001` by literally reusing its functions — no new extension or migration; see the design note above for why.
- [x] AC-4: Filter state (the `q` query param) syncs to the URL, debounced, via `router.replace` — closes AC-6.3 above. Suspense boundary added around `MeetingFilter` in `app/[state]/[city]/page.tsx`; confirmed the route still statically renders (`next build`'s `●` marker unchanged).
- [x] AC-5: Match-context snippets extend to the newly searchable fields ("Matches in Key Decisions: …", "Matches in Topic: …"), rendered the same way as the pre-existing "Matches in summary: …" line.

**Files Modified:** `app/lib/cityData.ts` (`searchMeetingsForCity`, `MeetingSearchResult`), `app/actions/searchMeetings.ts` (new), `app/components/MeetingFilter.tsx` (debounced server search + URL sync), `app/components/MeetingCard.tsx` (`extraSnippet` prop), `app/[state]/[city]/page.tsx` (Suspense boundary + `MeetingListFallback`).

#### FEAT-VIDEO-POSTER-001 — Video thumbnail instead of a black first frame

**Status:** 🔄 AC-1/AC-3 shipped for YouTube; AC-2 (mp4 poster) investigated, genuinely blocked — see below

**As a** site visitor viewing a meeting page
**I want** to see a thumbnail before I press play
**So that** the video area doesn't look like a broken black box

User-reported (2026-09-08). No poster exists anywhere: `app/components/YouTubePlayer.tsx:85-90` renders an empty `aspect-video` div and injects the iframe from `useEffect` after the IFrame API loads; the mp4 `<video>` at `app/components/VideoPlayer.tsx:71-77` has `preload="metadata"` and no `poster`.

**AC-1 implemented with one deliberate deviation from the literal wording.** "Click-to-load" (a lazy-load facade deferring the IFrame API/player mount until the user clicks) was rejected: `VideoSyncProvider.seekTo()`/`play()` (used by every in-page citation timestamp via `TimestampLink`) silently no-op until `registerPlayer()` has fired from the real player's `onReady`. Deferring that behind a click would break "click a transcript citation before ever pressing play" — a more central feature than the poster is cosmetic, and no smaller in scope than the poster itself to fix in tandem. Instead, the API/player still load eagerly exactly as before (registration timing unchanged), and a real thumbnail (`https://img.youtube.com/vi/<id>/hqdefault.jpg`, via `next/image` with a new `images.remotePatterns` entry in `next.config.ts` — no CSP configured anywhere in this repo, so no conflict) is layered on top of the loading iframe and removed once `onReady` fires. This fully addresses the "looks like a broken black box" complaint without touching load or registration timing.

**AC-2 investigated, genuinely blocked — correcting an initial wrong assumption first.** An early pass at this write-up claimed `videoProvider: "mp4"` was "effectively unused in production," based on a grep of `src/`/`webapp/` in `city-council-transcriber` that found no `"mp4"` assignment. That grep missed the real write path: **`export_transcription_data.py`** (top-level, not under `src/`) is what actually populates `video_provider` before it reaches Neon — `_resolve_video()` (`export_transcription_data.py:375-397`) derives `"mp4"` from a `webpage_url` matching known self-hosted-video hosts. Queried the real Neon data directly rather than trust the grep further: **100 of 381 meetings with a provider set are `mp4`** (`granicus`: 101, `youtube`: 24, `null`: 156) — all 100 sampled point at `video.seattle.gov`. Not a dead path; it's Seattle's entire video provider. Correcting this here rather than leaving the wrong claim standing, per this session's own established practice.

Given that, a client-side fix was worth checking before writing AC-2 off: browsers can grab a video frame into a `<canvas>` and read it back as a poster image (seek past a source's opening black slate, `drawImage`, `toDataURL()`) — no server pipeline needed. Verified empirically against a real URL rather than assumed: `curl -sI -H "Origin: https://<this site>" https://video.seattle.gov/media/council/land_052026_2822617.mp4` returns `Access-Control-Allow-Origin: https://www.seattlechannel.org` — scoped to Seattle's own player origin, not ours. Reading a canvas fed by a cross-origin `<video>` without a matching CORS grant taints the canvas and `toDataURL()`/`toBlob()` throws `SecurityError` — confirmed blocking, not theoretical, for 100/100 of the real mp4 rows sampled.

That leaves only a server-side option: have `city-council-transcriber`'s pipeline ffmpeg-grab a frame a few seconds past the start (avoiding a black opening slate), host it somewhere reachable by the frontend, and add a Prisma column to carry its URL. That's a real, separate scope — a new pipeline step, new storage/hosting decision, and a schema migration — not a "add a `poster` attribute" fix, and not something to fold into this story unilaterally. Flagged as its own follow-up rather than built or waved off.

**Acceptance Criteria:**
- [x] AC-1: YouTube shows a real thumbnail (not click-to-load — see note above) until the API resolves.
- [ ] AC-2: mp4 poster — not implemented. Client-side frame-capture is blocked by CORS on the real data (verified against `video.seattle.gov`, Seattle's entire mp4 fleet — 100 meetings); a working fix needs a server-side frame-grab step in `city-council-transcriber` plus a new Prisma column, scoped as a follow-up story, not built here.
- [x] AC-3: A meeting with no derivable thumbnail degrades to today's behavior — true by construction (mp4 path is untouched; YouTube's overlay simply doesn't render once `ready`).

**Files Modified:** `next.config.ts` (`images.remotePatterns` for `img.youtube.com`), `app/components/YouTubePlayer.tsx`.

#### FIX-EXTERNAL-VIDEO-LABEL-001 — Label external video links (e.g. FCTV) and note VPN blocking

**Status:** 🚫 On hold (2026-09-09, user decision) — deprioritized, not built. Not blocked on anything technical; parked by choice.

**As a** site visitor clicking an external video link
**I want** to know where it's taking me
**So that** I'm not confused by an unfamiliar name like "FCTV" or a link that fails silently over VPN

User-reported (2026-09-08): didn't know what FCTV was (Fort Collins's city cable TV); the livestream link was unreachable with VPN on. `VideoPlayer.tsx:129-136` → `ExternalLinkVideo` links out with no context about the destination.

**Open design question, unresolved:** `videoProvider` (`youtube`/`mp4`/`granicus`/unknown-fallback) has no per-city "friendly source name" concept anywhere in the codebase today — nothing maps to "FCTV." AC-1 as written needs either (a) new per-city config threaded from `city-council-transcriber` through Neon to the frontend, or (b) a generic hostname-derived label ("Watch on fctv.org ↗") requiring no schema change but less polished than the plan's example copy. Flagged to the user rather than picked unilaterally; deferred instead of decided.

**Acceptance Criteria:**
- [ ] AC-1: External video links name their source and note that they leave the site (e.g. "Watch on FCTV (Fort Collins city cable) ↗").
- [ ] AC-2: Copy notes that some city streams block VPN/out-of-region traffic. The VPN block itself is the source city's, not ours — do not attempt to proxy around it.

#### FIX-STALE-AGENDA-PREDICATE-001 — "Agenda fetch looks stuck" alert overstates its evidence

**Status:** ✅ Done

**As an** admin reading the daily digest
**I want** the "agenda fetch looks stuck" warning to only claim what's actually provable
**So that** I can trust the diagnostic instead of chasing a claim the data doesn't support

**Investigated, and the original framing turned out to be half right.** The plan suspected `agendaLastFetchedAt` meant "this row was ever touched" (set on every stub upsert, `city-council-transcriber/src/neon_writer.py:1283`'s `ON CONFLICT` branch) rather than "a fetch was attempted." Traced every production caller of `_upsert_stub_meeting_row`/`upsert_meeting_documents_batch` in `city-council-transcriber` to check this precisely:
- The discovery scraper (`upcoming_scraper.py`'s per-city loop) only calls the stub-upsert path after a non-raising `fetch_upcoming_documents()` call, gated by `fetch_documents` — which defaults `True` and is never set `False` by any real caller (only 2 test files do). So this path's `agendaLastFetchedAt` write is always downstream of a real attempt in production. **Not a live bug** — same "correctly gated by its own caller, just looks unconditional in isolation" shape as `FIX-ANNOTATEDTEXT-REMAINDER-DUP-001`'s and `FIX-TIMESTAMP-LABEL-EMPTY-001`'s "theoretical, not reproduced" findings earlier in this same session.
- The ongoing refresh loop (`run_document_refresh_for_city` → `_sync_docs_refresh_batch_to_neon`) only syncs `synced_this_cycle`, built strictly from candidates whose `fetch_meeting_documents()` call didn't raise this cycle — **but** that function returns normally (not raising) in a second case besides "genuinely fetched, nothing there": when it can't resolve the meeting to a source event at all (`result["error"] = "Could not resolve meeting to CivicClerk event..."`, logged via the success branch, per the codebase's own comment at `upcoming_scraper.py:3762-3766`). The refresh loop's caller doesn't branch on `result.get("error")` before adding to `synced_this_cycle` — so **this is the live gap**: `agendaLastFetchedAt` (and by extension the digest's "the agenda source was scraped" claim) doesn't actually distinguish "reached the source, found nothing" from "never resolved the source at all."

**Fix chosen, scoped deliberately small (per AC-1's own second branch):** rather than restructure the Python refresh loop's success/failure semantics — which several other things key off (`synced_this_cycle` also drives the local backoff-attempt marker, unrelated to this Neon column, so a change there risks widening scope into `FIX-DOCS-REFRESH-DEAD-CANDIDATES-001`'s territory) — corrected the claim in `city-council-transcripts` to state only what's provable from the column: "the agenda source was scraped" (implies reached) became "a document/agenda refresh ran... this can mean the source had nothing posted, or that the scraper couldn't resolve this meeting to a source listing at all." Same correction applied to `findStaleAgendaMeetings`'s own docstring.

**Acceptance Criteria:**
- [x] AC-1: the digest copy is corrected to match what the column proves (second branch — the predicate/column itself is left alone, since restructuring the Python write path was judged out of proportion to what this story asked for; the write-path ambiguity is now documented in both places so a future session doesn't have to re-derive it).

**Files Modified:** `app/lib/adminDigest.ts` (digest copy + `findStaleAgendaMeetings` docstring). No changes needed in `city-council-transcriber` — investigated, not touched.

### Phase 2 — Hot topics on the Fort Collins page (manual curation)

#### FEAT-SEARCH-CLICK-ANALYTICS-001 — Usage analytics to drive topic/interest-area curation

**Status:** 📋 Not started — backlog write-up only, per user request (2026-09-09); not scoped for a build yet.

**As a** person curating a city's interest areas / hot topics
**I want** to know what residents actually search for and click on
**So that** curation is driven by real usage, not just resident anecdotes and guesswork

Raised during Fort Collins topic curation (`FEAT-FORTCOLLINS-INTEREST-AREAS-001`): the user asked to "learn from click behavior and search queries" as a curation input. Checked first, not assumed — **there is currently zero analytics infrastructure in this codebase**: no PostHog/Plausible/Vercel Analytics/`gtag`, no search-query logging, no click tracking, nothing (grepped `app/`, `package.json`). That signal doesn't exist to learn from today. `FEAT-SEARCH-SERVERSIDE-SURFACE-001`'s new `searchMeetings` server action is the one place a search query already passes through server-side code, making it the natural place to add logging if this gets built — but nothing does yet.

**Real, unresolved design questions before this is buildable** — deliberately not picked unilaterally, since each has a real tradeoff:
- **What to capture.** Raw free-text search queries on a public civic site can carry real sensitivity ("eviction help," "restraining order," a specific resident's name/address) — logging them verbatim tied to a session/IP is a different privacy posture than logging normalized tokens with no user identifier. Page/topic views are much lower-risk.
- **Where it lives.** Three real options, not equivalent: (a) a new Neon table (`SearchEvent`/`PageView`) — full control, but is new schema + retention/cleanup to own; (b) a privacy-focused third-party (Plausible/Fathom — cookieless, aggregate) — zero query-level detail, good for page-view "what's hot" but can't answer "what did they search that found nothing"; (c) Vercel Analytics — already on the hosting platform, near-zero setup, but page-view-only, no custom search-query events on the free tier.
- **Retention.** A raw per-query log kept indefinitely is a different risk profile than a 30/90-day rolling window or day-level aggregate counts — worth deciding before, not after, anything is collected.
- **Actual current traffic volume** — not measured, but likely small (single-digit cities, this session's own DB queries show a few hundred meetings total) — worth confirming whether a full analytics platform is even proportionate yet, versus something as simple as a periodic manual review of aggregated top-query counts.

**Recommended starting shape** (a recommendation for the next design pass, not a decision made here): log normalized search tokens (reuse `app/lib/search.ts`'s existing `tokenizeQuery`) + result count + a coarse timestamp into a small Neon table — no raw free text, no IP, no user/session identifier — answering "what are people searching for that turns up nothing" without carrying PII risk. Pair with Vercel Analytics (already available, zero extra infra) for page/topic-view counts to answer "what's actually being read." Both are additive to `FEAT-CITY-HOT-TOPICS-001`'s manual curation, not a replacement for it — this feeds evidence into a human decision, the same role the real-data checks played in curating Fort Collins' list.

**Acceptance Criteria:** none yet — this needs its own scoping/design pass (privacy posture, storage choice, retention policy) before acceptance criteria can be written responsibly.

#### FEAT-FORTCOLLINS-INTEREST-AREAS-001 — Curate and generate Fort Collins interest areas

**Status:** ✅ Done (2026-09-09) — published to production Neon and live-verified.

**Repo:** `city-council-transcriber` (config/generation); `city-council-transcripts` (rendering, AC-4).

**As a** Fort Collins resident
**I want** the topics the city cares about (data centers, Flock cameras, etc.) to actually be tracked
**So that** the topics page isn't empty and hot-issue summaries have something to show

Root cause: `config/cities/fort-collins/interest_areas.json` was `{"schema_version": "2.0.0", "history": [...], "custom": []}` — empty. Zero interest areas configured ⇒ zero generated ⇒ empty topics page. Monterey Park's equivalent is populated (Spending, Barnes Park Pool, Data Centers, Bike Lanes), which is why its topics page works. Note `config/cities/fort-collins/topics.json` is a different, unrelated thing (the generic per-meeting `TopicSummary` taxonomy, not city-level topic rollups).

**Also found: Montebello's `interest_areas.json` is equally empty** (`custom: []`), not previously flagged anywhere in the backlog — checked all 4 cities while curating Fort Collins' list, per the user's explicit request. This is a valid, expected starting state per `docs/ADDING_A_CITY.md`/`_template/README.md` (not a bug — "empty `custom` array is OK to start"), not something to fix by inventing a topic list nobody has confirmed. Left as a documented, known gap for whoever curates Montebello next — no fabricated topics added here.

**AC-1, final confirmed list** (resolved with the user before generating, since "a bad list is worse than none"): 2 from direct resident feedback (Data Centers — `global_topic_id: "data_centers"`, reused from Monterey Park/Seattle's shared registry per `config/global_topics.json`; Flock Cameras / Surveillance), 1 from a specific resident-reported siting dispute (Homeless Shelter Siting, Stuart St. area — a church proposed as a shelter; zero corroboration in the transcribed archive as of this date, starts empty and fills in once it reaches a council agenda), 4 found recurring in the real archive while curating (EPIC Gate / Stewart St. Access — 5+ meetings, and *not* the same thing as the Stuart St. shelter dispute despite the similar street name, confirmed by checking actual transcript content rather than assuming; Hughes Site — 6 topic rows/4 meetings; Downtown Parking — 24 topic rows/10 meetings, the single most-discussed recurring theme in the whole archive; Housing Affordability & Zoning), and 2 carried over from the original review notes as lower-confidence/forward-looking (Montava, Poudre River — both lightly corroborated). Written to `config/cities/fort-collins/interest_areas.json`.

**AC-2, the storage-root footgun, fixed rather than worked around.** `scripts/generate_interest_areas.py`'s `--city` flag resolved `storage_base = STORAGE_BASE / args.city` — always the repo-local `storage/` dir (3 meetings for Fort Collins), never consulting `get_storage_root()`/`storage_config.json` (the real archive, 51 meetings). Fixed to call `get_storage_root() / args.city`, matching every other part of the codebase's resolution order — this was a trap for the *next* city too, not just Fort Collins, so fixing the flag was preferred over a one-off workaround invocation.

**Model resolution, learned from this session's earlier gpt-oss-20b drift finding.** `generate_interest_areas.py --provider openai --model openai/gpt-oss-20b` (explicit flags) actually fails — it builds a bare `LLMConfig` with no `base_url`/`api_key`, so the OpenAI-compatible client tries to reach real `api.openai.com` and errors "provider not available." The correct invocation for LM Studio is to let auto-detect run (`detect_available_provider()`, which probes LM Studio's default port and picks up `OPENAI_MODEL` from the environment) rather than pass `--provider`/`--model` explicitly: `OPENAI_MODEL=openai/gpt-oss-20b python3 scripts/generate_interest_areas.py --city fort-collins`. Confirmed Ollama isn't running locally, so auto-detect's Ollama-first check doesn't hijack this onto an unintended provider.

**Timing, measured before committing to the full run.** A single meeting × 9 areas took ~5 minutes against `openai/gpt-oss-20b` locally (measured directly, not estimated) — the full 51-meeting archive is therefore a multi-hour job, running in the background as of this write-up. Spot-checked the single-meeting result before launching the full run: correctly found `housing_affordability_zoning` discussed and all 8 other areas *not* discussed for that meeting — including correctly rejecting `data_centers`, even though that meeting's raw text has both "data" and "centers" as unrelated scattered words (the same token-scatter case documented as a known limitation in `FEAT-SEARCH-SERVERSIDE-SURFACE-001`'s search matching) — real semantic classification, not naive keyword search, correctly avoided the false positive that naive search alone would have made.

**Acceptance Criteria:**
- [x] AC-1: `config/cities/fort-collins/interest_areas.json` gains curated areas with descriptions — final list confirmed with the user first (see above).
- [x] AC-2: `scripts/generate_interest_areas.py --city fort-collins` fixed (storage-root resolution) and running against the full real archive.
- [x] AC-3: Published to production Neon via `python3 -m src.main publish --city fort-collins --prod --yes` (user ran the command directly after explicit go-ahead — 9 areas, 459 status rows, 0 skipped). Surfaced a real, previously-undiscovered bug along the way: `/api/revalidate` 404'd on the city-level call because every `city.json`'s `state_code` is uppercase ("CO") while `City.stateCode` in Neon is always lowercase — not Fort-Collins-specific, every city hits this. Fixed in `city-council-transcripts` (`app/api/revalidate/route.ts`, normalized once, used at all 3 downstream call sites — a partial fix would have left 2 more silent no-ops), shipped as PR #73, merged, then the originally-failed revalidate call was re-triggered manually once deployed.
- [x] AC-4: Verified live against the real production site, not assumed: `https://counciloris.com/co/fort-collins/topics` renders all 9 curated topic names (`curl` + `grep` against the served HTML), and `/topics/downtown_parking` (spot-checked as the highest-volume area) renders a real cross-meeting timeline — 9 distinct meetings linked with per-citation timestamp anchors, spanning 2025-08-12 through 2026-09-01.
- [x] AC-5: The runbook already existed (`docs/ADDING_A_CITY.md`, `config/cities/_template/README.md`) — the original premise that this needed writing from scratch was wrong. Fixed a real, smaller gap instead: the template's schema blurb was stale (missing `schema_version`/per-area `version`/`history`/`global_topic_id`, i.e. describing the v1 shape, not the real v2.0.0 one) and gave no guidance on `global_topic_id` or on confirming a list before generating. Corrected in place rather than duplicating a doc that already existed.

#### FEAT-CITY-HOT-TOPICS-001 — Surface hot topics on the city page

**Status:** ✅ Done (2026-09-09) — verified live against real Fort Collins production data.

**As a** Fort Collins resident visiting the city page
**I want** to immediately see what the hot issues are (data centers, Flock cameras) with a one-line summary
**So that** I don't have to dig through every meeting to find out what's being discussed

`app/[state]/[city]/page.tsx` never called `getInterestAreasForCity` and contained zero links to `/topics` — neither did `MeetingCard.tsx` or `CityCard.tsx`. The only entry point was the header tab, which renders only once already inside a city — which is why the topics nav shipped in prior PRs but the user still never found it.

**Fixed:**
- New `getInterestAreaSummariesForCity(stateCode, citySlug, limit)` in `app/lib/cityData.ts` — a narrow sibling of `getInterestAreasForCity`, not a narrowing of it in place (the `/topics` listing page depends on that function's full `meetings[]` join for its own sort). Filters `meetingsDiscussed: { gt: 0 }` and caps `take: limit` in the query itself (SQL `orderBy` before `take`, deterministic, curated `sortOrder` preserved), joining only a single most-recent discussed-meeting date per area (`take: 1`) instead of full per-meeting history.
- New shared `app/components/TopicCard.tsx`, extracted from `TopicsFilter.tsx`'s previously-inline card markup — no `"use client"` (both `HighlightedText` and `formatMeetingDate` are server-safe), so the city page renders it with zero added client JS. `headingLevel` prop (`2` default, `3` on the city page) keeps a valid heading outline in both contexts. `TopicsFilter.tsx` now consumes it instead of duplicating markup; `/topics` listing page needed no changes at all.
- New "What's being talked about" block in `app/[state]/[city]/page.tsx`, inserted between the recent-activity card and the city summary paragraph. Fetched via the page's existing `Promise.all`, capped at 5 by curated `sortOrder`.

**Acceptance Criteria:**
- [x] AC-1: "What's being talked about" block: topic name, one-line `statusSummary`, meeting count + most-recent date, `mostRecentActivity`, linking to `/[state]/[city]/topics/[slug]` (not a bare `/topics/[slug]` — corrected from an earlier draft's wrong route assumption). Ends with a "See all topics →" link.
- [x] AC-2: New narrow sibling query function (see above) rather than reusing/narrowing `getInterestAreasForCity` in place, added to the page's `Promise.all`.
- [x] AC-3: Curation expressed through the existing `InterestArea.sortOrder`/`source` columns — no schema change.
- [x] AC-4: Cities with no interest areas render nothing. Verified live: Montebello (`ca/montebello`, zero interest areas as of this date) shows no block, no heading, no placeholder — confirmed via direct DOM query, not just eyeballed.
- [x] AC-5: Revalidation — **no gap, confirmed by reading both sides of the pipe.** `app/api/revalidate/route.ts`'s city-level branch already revalidates the city page path itself via `revalidateCityPaths`, and `city-council-transcriber/src/publish.py` calls that unconditionally after every publish sweep that writes interest areas. This was already fixed as a side effect of this session's earlier, unrelated revalidate case-sensitivity bug fix — no new plumbing needed.

**Verified live** against real Fort Collins production data (read-only `DATABASE_URL` against production Neon, per this session's established pattern): queried the expected answer first (5 of 9 areas have `meetingsDiscussed > 0`, by `sortOrder`: Data Centers, Flock Cameras / Surveillance, EPIC Gate / Stewart St. Access, Hughes Site, Downtown Parking), then confirmed the rendered page matches exactly — names, order, and link targets. Regression-checked `/co/fort-collins/topics` itself (search highlighting, all 3 sorts, all 3 filters) since `TopicsFilter.tsx` was touched — all unregressed. Checked dark mode and a 390px mobile viewport. `npx tsc --noEmit`, `npx eslint`, and `npm run build` all clean.

**Pre-existing, out-of-scope observation:** Fort Collins' Data Centers area's `mostRecentActivity` field is a raw meeting slug (`2026-08-25/city-council-work-session`) rather than a human-readable description — confirmed this already renders identically on the live, unmodified `/topics` page today, so it's a transcriber-side generation data-quality issue, not a regression from this story. Not fixed here.

**Files Modified:** `app/lib/cityData.ts`, `app/components/TopicCard.tsx` (new), `app/components/TopicsFilter.tsx`, `app/[state]/[city]/page.tsx`.

#### FIX-INTERESTAREA-COUNT-CONSISTENCY-001 — Topics index and detail page disagree on meeting counts

**Status:** ✅ Done

**As a** site visitor comparing a topic's index card to its detail page
**I want** the same meeting count and the same discussed/not-discussed filter in both places
**So that** the numbers don't contradict each other

Two inconsistencies, which become visible the moment a city has real topics: `getInterestAreasForCity` filters `meetingStatuses: { where: { discussed: true } }` (`cityData.ts:351`); `getInterestArea` had no such filter (`cityData.ts:426`), so the detail-page timeline could include `PREVIEW`-phase/not-discussed rows whenever they carry a `summary` (`topics/[slug]/page.tsx:69`). Separately, "how many meetings" was computed two ways: the index recomputed as `confidence >= 0.5` over `area.meetings` (`topics/page.tsx:51-53`), the detail page rendered the DB's `area.meetingsDiscussed` (`topics/[slug]/page.tsx:107-115`) — two independent definitions of the same number.

**Fixed:** `getInterestArea`'s `meetingStatuses` select now carries the same `where: { discussed: true }` as `getInterestAreasForCity`, so both queries return the identical set of meetings for a given area (AC-1). The index page's `discussedCount` no longer recomputes a confidence threshold — it now reads `area.meetingsDiscussed ?? 0`, the same DB field the detail page already rendered, so both pages show one number for the same area (AC-2). The `?? 0` coalesce matches the detail page's `!== null` gate: `TopicsFilter` only renders the count badge when it's `> 0`, so a null/zero area shows nothing on either page, same as before.

**Acceptance Criteria:**
- [x] AC-1: One definition of "discussed," applied in both queries.
- [x] AC-2: One count, rendered identically on index and detail.

**Files Modified:** `app/lib/cityData.ts` (`getInterestArea`'s select), `app/[state]/[city]/topics/page.tsx` (`discussedCount` derivation).

### Phase 3 — Meeting page polish

#### FIX-MEETING-LAYOUT-ALIGNMENT-001 — Meeting page padding/alignment/blank-space cleanup

**Status:** ✅ Done (2026-09-09) — reviewed live against the real Fort Collins Sept 1, 2026 meeting page (has video, unreviewed transcript) per AC-4, with the user walked through before/after screenshots and asked to confirm the one genuinely open design call (AC-3's bottom-row restructuring) before implementing, per this story's own "needs a human looking at the real page" framing.

**As a** site visitor reading a meeting page
**I want** sections to be consistently spaced and sized to their content
**So that** the page doesn't look unfinished with large blank areas and misaligned headings

User-reported (2026-09-08): "layout could use polish… things are placed in weird spots… lots of blank space and not aligned." All in `app/transcripts/[...slug]/page.tsx` unless noted:
- Inconsistent padding: `:458` (TL;DR) and `:499` (Topics) are `<section className="p-6">` with no border/background; Summary (`:510`), Transcript (`:690`), Video (`:708`), Reference (`:725`) have none — the top two headings are inset 24px from every heading below with nothing visible to justify it.
- Blank space under TL;DR: `TopicsPanel.tsx:81` pins `contentClassName="md:h-[220px] md:overflow-y-auto"`. The left grid cell holds a 1–3 sentence logline and stretches to that row height — directly reversing `TabbedPanel.tsx:65-67`'s own comment that only the active panel renders "so the container sizes to the tab in view rather than reserving the height of the tallest tab."
- Mostly-empty first column: `:685` is `lg:grid-cols-3` where column 1 is a collapsed `<details>` (a single "▶ Transcript" line) next to a tall Reference column — ~90% whitespace on load.
- Empty third column with no video: the header link at `:425` needs only `videoUrl`; the player at `:706` needs `videoUrl && videoProvider`. A row with a generic `videoUrl` but no `videoProvider`/legacy URL renders the header link and no player.
- `DocumentsPanel.tsx:121-123` uses an `h-full min-h-0` chain but its parent `<section>` (`:725`) sets no height, so tab content scrolls in an arbitrary box instead of sizing to content.
- `<p className="flex gap-2 items-start">` at `:519` combined with `max-w-prose` at `:513` lets the timestamp column eat into the text measure.

**Fixed:**
- **AC-1:** dropped the outlier `p-6` from the TL;DR and Topics sections rather than adding padding to the other four — the minority pattern (2 of 6) lost, matching the majority. Measured before and after via `getBoundingClientRect`: "TL;DR"/"Summary" headings were 24px apart (56px vs 32px from the left edge); now both, and Video/Documents below them, land at exactly 32px.
- **AC-2:** `TopicsPanel.tsx`'s fixed `contentClassName="md:h-[220px] ..."` became a `max-height` cap instead (`md:max-h-[320px] md:overflow-y-auto`). Verified it actually responds to content, not just a relabeled fixed number, by switching the active tab live and re-measuring the *row* (not just the capped content box): Timeline (7 items, this meeting's default tab) measures 375px; switching to Key Decisions (3 items) drops it to 215px with no code change — the row now follows whichever tab is open instead of being floored at 220px regardless.
- **AC-3:** presented the user two restructuring options (full-width Transcript strip above Video/Documents, vs. below) plus a smaller-footprint "leave it for a follow-up" option; user chose full-width-below, reasoning that Video/Documents are the primary content and Transcript (already collapsed-by-default, explicitly "not the first thing people read" per the existing code comment) belongs after them, not before. Implemented: Video+Documents are now a `lg:grid-cols-2` row that collapses to a single column (new `hasVideo` boolean, used only for the grid className — the JSX gate on the Video section itself stays the original `videoUrl && videoProvider` so TypeScript keeps narrowing them, no non-null assertions needed) when there's no video, instead of a hard-coded 3-column grid with only 2 children leaving a permanently dead third column; Transcript moved to a full-width block below that row rather than a third, force-stretched grid column — removes the ~90%-blank first-column effect entirely (verified: the collapsed "▶ Transcript" line no longer stretches to match a taller sibling), and an *expanded* transcript now reads at full page width instead of a third of it. `TranscriptViewer.tsx`'s own `order-2 lg:order-1 lg:col-span-1` classes were dead even before this change (no grid ever wrapped that inner `<section>` directly) — removed for clarity while touching the file. **Both branches verified live, not just the video-present one:** a real no-video Seattle meeting (`2026-07-22/select-committee-on-the-families-education-preschool-and-promise-levy-6-yr-implementation-and-evaluation-plan`) renders Documents alone at the full 1216px row width with no dead column and no broken `h-full` sizing. Checked production data for the story's other named shape — `videoUrl` set with no `videoProvider`/legacy URL — and found zero such rows exist today (a query, not an assumption), so that exact branch has no live case to render; the header's separate "Video ↗" link (`:431`, gated on bare `videoUrl`) would still show with no player if one ever exists, same pre-existing inconsistency the original investigation listed as an observation, not an AC — left as-is, now with an explicit note instead of a silent gap.
- **AC-4:** verified against the real, live Fort Collins Sept 1, 2026 meeting page (video present, `transcriptReviewed: false`) — pointed a local dev server's `DATABASE_URL` at the real production Neon read-only (no writes) to render the actual row, screenshotted before/after and at a 390px mobile width with Playwright (confirmed single-column stacking, no side-gutter violations), and measured every claim above directly via `getBoundingClientRect`/computed styles rather than eyeballing screenshots alone.

**Not touched, deliberately out of this story's 4 ACs** (noted in the original investigation but never promoted to an AC): `DocumentsPanel.tsx`'s `h-full min-h-0` chain, and the `flex gap-2 items-start` + `max-w-prose` interaction in the Summary section's fallback-timestamp layout. Neither showed a live defect on either verification page (video-present or no-video) after AC-3's restructuring: with the whitespace's root cause removed, Documents' `h-full` now resolves against a real, non-degenerate stretched grid-row height in both cases.

**Files Modified:** `app/transcripts/[...slug]/page.tsx`, `app/components/TopicsPanel.tsx`, `app/components/TranscriptViewer.tsx`.

**Acceptance Criteria:**
- [x] AC-1: One padding/container convention across all top-level sections.
- [x] AC-2: The Topics panel sizes to content; no fixed `md:h-[220px]`.
- [x] AC-3: The bottom grid reflows so a collapsed transcript and a missing video don't leave dead columns.
- [x] AC-4: Verified against the real Fort Collins Sept 1, 2026 meeting page (has video, unreviewed transcript).

#### FIX-REFERENCE-HEADING-001 — "Reference" section heading doesn't match its content or its own link text

**Status:** ✅ Done

**As a** site visitor
**I want** the section labeled "Reference" to have a name that describes Documents/Minutes/Agenda/Votes
**So that** I understand what it holds before clicking in

`<section id="reference"><h2>Reference</h2>` (`page.tsx:725-726`) holds Documents/Minutes/Agenda/Council Members & Votes tabs — source material, not citations. The only in-page link to it (`page.tsx:604-609`) already reads "View documents & minutes ↓" — the heading and its own anchor disagree.

**Fixed:** took AC-1's first option (heading matches anchor text) over dropping/promoting the tabs, since the latter is a bigger visual-design change that belongs with the Phase 3 layout work (`FIX-MEETING-LAYOUT-ALIGNMENT-001`), which itself needs a human looking at the real page rather than a blind implementation. Heading changed to "Documents & Minutes"; `id="reference"` left untouched (AC-2) so the anchor and any external links keep landing correctly — confirmed no other reference to the old heading text anywhere in the codebase (`grep` for `"Reference"`/`>Reference<`, zero hits).

**Acceptance Criteria:**
- [x] AC-1: The heading matches the anchor text ("Documents & Minutes").
- [x] AC-2: `id="reference"` preserved.
- [x] AC-3: Noted directly in the code comment above the section — `MeetingSummaryItem.references` is unrelated, not touched here.

**Files Modified:** `app/transcripts/[...slug]/page.tsx`.

#### FIX-SUMMARY-GATE-NULL-001 — Summary blocks silently dropped when `meeting.summary` is null

**Status:** ✅ Done

**As a** site visitor
**I want** the Summary section to render whenever there's summary content to show
**So that** I don't see a placeholder/fallback when real content exists but wasn't gated correctly

`page.tsx:512` (now `:518`) branches on `meeting.summary` but renders `summaryBlocks`. When `summary` is null and `SUMMARY_BLOCK` rows exist, the blocks are dropped and the page falls through to topicSummaries or a placeholder.

**Investigated the write side before fixing** (same pattern as the two stories above this session): checked whether `city-council-transcriber` can actually produce `SUMMARY_BLOCK` rows (from `summary.overview_blocks`) while leaving `Meeting.summary` (from `summary.overview`) null. Found `_ensure_overview_blocks()` and 3 separate call sites (`src/summarizer.py:1720`, `:1778`, `:2912`) that derive `summary.overview = "\n\n".join(b["text"] for b in summary.overview_blocks)` whenever blocks are populated — so in current code, the two are kept in sync by construction, same "theoretical, not reproduced" shape as this session's other findings. Fixed anyway: the corrected gate is strictly more correct regardless of current reachability (a stale/historical row, or a future pipeline change that breaks the sync, both stay handled), and the change carries zero regression risk — the inner ternary at the original `:558` (now `:520`) already re-checks `summaryBlocks.length > 0` independently before ever touching `meeting.summary!`, so widening the outer gate can't newly reach that non-null assertion with a null value.

**Acceptance Criteria:**
- [x] AC-1: The gate tests what is actually rendered (`summaryBlocks.length > 0 || meeting.summary`).

**Files Modified:** `app/transcripts/[...slug]/page.tsx`.

### Parked — write the story, don't build it yet

#### FEAT-MEETING-TIER-DEDUP-001 — TL;DR / Summary / Timeline repeat the same content

**Status:** ✅ Taken up (2026-11-13) by the owner's direction: FEAT-TLDR-SUMMARY-TOGGLE-001 (Summary collapses behind the TL;DR) and FEAT-MEETING-OUTLINE-001 (Timeline becomes the agenda outline). Originally parked 2026-09-08.

**As a** reader of a meeting page
**I want** the TL;DR, Summary, and Timeline to each add something new
**So that** I'm not reading the same fact (e.g. the Montava project) restated three times

User-reported (2026-09-08): "TLDR and timeline and summary — e.g. Montava is in all 3… doesn't make sense for a user to read all 3 things, there is repetition," plus a request to apply "bite/snack/meal" content design — a high-level list that expands for detail, rather than a wall of text.

Facts for whoever picks this up:
- `Meeting.logline` → "TL;DR" (`page.tsx:460-482`). `Meeting.summary` → "Summary" (`page.tsx:512-554`). The "Timeline" tab is `MeetingSummaryItem` rows of type `TIMELINE_BULLET` (`page.tsx:310-342` → `TopicsPanel`).
- `Meeting.timelineBullets` is a dead column — referenced only in `prisma/schema.prisma:99`, one migration, and a comment at `cityData.ts:161`. Changing the timeline means touching `SUMMARY_TYPE_ORDER` (`page.tsx:42-48`), `HIDDEN_SUMMARY_TYPES` (`page.tsx:30`), and `labels.ts:42` — not that column.
- The adjacency is what makes it read as repetition: `TIMELINE_BULLET` sorts first (`page.tsx:43, :335-342`) and `TabbedPanel.tsx:26` defaults to tab 0, so a chronological retelling renders immediately right of the TL;DR, and the prose Summary repeats it again below.
- The bite/snack/meal vocabulary already exists in this product — `city-council-transcriber/src/upcoming_summarizer.py::generate_alert_tiers` feeds `emails/UpcomingMeeting.tsx`. An alternate meeting view could reuse that framing.
- Check `FIX-ANNOTATEDTEXT-REMAINDER-DUP-001` first — some of the perceived duplication may be that bug, not the tier design.

Direction if built: give each field one job — `logline` = the one line, `TIMELINE_BULLET` = the navigational spine with timestamps, `summary` = collapsed/secondary — with progressive disclosure. Whether generation prompts also change (transcriber side, requires regenerating existing meetings) is a separate decision, deliberately not taken now.

### Product questions raised in this session — not planned work

Recorded so they aren't silently converted into engineering without a product decision:
- Who is Counciloris for — a resident who wants "what's going on" vs. an organizer who wants "are there protest plans, is anyone showing up"? Possibly a different product.
- Alert fatigue vs. coverage — "the problem of constant updates is you stop reading it." Idea: a "tell me when it's a hot issue" subscription tier distinct from per-meeting alerts (builds on `AlertFrequency`, needs a definition of "hot" first).
- Using search queries as a curation signal for future users — requires query logging, which doesn't exist; also a privacy decision (cf. `US-PREF-003`'s stated bar).
- How much topic curation should be manual vs. AI vs. supervised — `FEAT-FORTCOLLINS-INTEREST-AREAS-001` answers this as "manual for now" for one city; it doesn't answer it at scale.
- Hyperlocal relevance (e.g. a homeless shelter across the street mattering only to immediate neighbors, who'd search a landmark name like "church") — a search-quality problem, covered by `FEAT-SEARCH-NORMALIZE-HIGHLIGHT-001`/`FEAT-SEARCH-SERVERSIDE-SURFACE-001`, not a curation problem.
- Distribution — posting summaries to the Fort Collins subreddit/Nextdoor, both to gauge interest and to reach people. Not engineering work; a go-to-market decision.

---

## Backlog: PoC feedback Phases 4–6

The PoC feedback session (2026-06) surfaced themes beyond what shipped in Phases 0–3 (homepage/nav/affordance cleanup, TLDR-first meeting pages, council member vote transparency, search/filter, and the slug-vs-filename naming fix). **Phase 4 (alerts & subscriptions) shipped** across PRs #7, #11, #12, #13, #17, #18, #21–23 (2026-06-26 through 2026-07-17) — the statuses below were reconciled 2026-07-27 after they were found still marked "Not started" despite being live on `main`. Phases 5–6 remain backlog, **not implemented yet** — scope each into its own pass before building.

### Phase 4 — Alerts & subscriptions

Builds on the existing module spec at `specs/subscription/requirements.md` and `specs/subscription/design.md`, which already covers the base subscribe/confirm/unsubscribe flow (US-1–US-3 there). The stories below extend that module with the specific behavior PoC testers asked for: **alerting before** a vote happens, not after.

#### US-ALERT-001 — Subscribe to a city's upcoming agenda items

**Status:** ✅ Done (reconciled 2026-07-27 — shipped, PRD was stale)

**As a** resident who doesn't check the site regularly
**I want** to subscribe to a city and get notified about upcoming meetings
**So that** I don't have to remember to come back and check

**Acceptance Criteria:**
- [x] AC-1.1: `Subscriber`/`Subscription` models (`prisma/schema.prisma`) — superset of the original spec (adds `AlertFrequency`, `kind`, per-subscription `unsubscribeToken`).
- [x] AC-1.2: `MEETING_UPCOMING` alerts (`app/lib/alerts.ts::createMeetingUpcomingAlert`) fire once an agenda is available, fanned out per subscriber frequency via `publishAlertToSubscribers`; sourced from the transcriber's `POST /api/admin/upcoming-alert` (`agenda_available` gate — a no-agenda placeholder is admin-only, not sent to subscribers).
- [x] AC-1.3: Email body (`emails/UpcomingMeeting.tsx`) renders LLM-generated "bite/snack/meal" plain-language tiers (`city-council-transcriber/src/upcoming_summarizer.py::generate_alert_tiers`), not raw agenda codes — satisfies the intent, though implemented via LLM summarization rather than the originally-suggested `app/lib/labels.ts` term substitution.

#### US-ALERT-002 — Notify ahead of an upcoming vote

**Status:** 🔄 Partially done (reconciled 2026-07-27) — core mechanism shipped; no guaranteed minimum lead time

**As a** resident concerned about a specific issue (e.g. data centers, housing)
**I want** to be told *before* the council votes on it
**So that** I have a chance to act (show up, comment, contact my rep) while it still matters

PoC feedback was explicit that this is the single most valuable feature: *"the biggest thing is to alert AHEAD of time. If something already happened, what are you going to do about it?"*

**Acceptance Criteria:**
- [x] AC-2.1: Agenda data now exists before the meeting — `city-council-transcriber`'s `upcoming_scraper.py` pre-fetches agendas and upserts a pre-transcription `Meeting`/`AgendaItemVersion` stub into Neon.
- [ ] AC-2.2: A background job (`interest_area_notifier.py` → `POST /api/admin/interest-area-alert`, preview phase) does detect newly-published agenda items matching a subscriber's watched topic/city and notifies before the meeting — but **there is no enforced minimum lead time**; whether it lands 48h ahead depends entirely on how far ahead the source city posts its agenda and how quickly the scraper notices (today's flat scrape interval, being tightened by `US-CADENCE-PREDICT-001` in the sibling repo). A city that posts its agenda the same day gets a same-day alert, not a blocked one. If a hard 48h floor is actually wanted, that's unbuilt — file as a follow-up rather than assuming it's covered.
- [x] AC-2.3: `emails/InterestAreaUpdated.tsx`/`UpcomingMeeting.tsx` include the item/topic name, the meeting date, and a direct link (`areaUrl`/`meetingUrl`) to the not-yet-held meeting page.

#### US-ALERT-003 — Topic watch alerts

**Status:** ✅ Done (reconciled 2026-07-27 — shipped, PRD was stale)

**As a** resident who cares about specific issues, not every meeting
**I want** to watch a topic (e.g. "housing", "data centers") across all meetings for my city
**So that** I only get notified when something relevant comes up, not every meeting

**Acceptance Criteria:**
- [x] AC-3.1: `InterestArea` model (per-city topic, `slug`/`name`/`globalTopicId` cross-link) — a first-class model rather than free-text tagging on `Subscriber`, since a topic needs its own page/URL on the site (`app/[state]/[city]/topics/[slug]/page.tsx`), not just an alert-matching key.
- [x] AC-3.2: Matched at ingestion by `city-council-transcriber`'s `interest_area_summarizer.py` (both premeeting/preview and postmeeting phases), written to `InterestAreaMeetingStatus`.
- [x] AC-3.3: `app/subscriptions/page.tsx` lists each `Subscription` row (including `TOPIC_IN_CITY_UPDATES`) individually and unsubscribes by row (`unsubscribe(token, subscriptionId)`) — removing one watched topic doesn't require re-subscribing to the rest; adding a new topic happens via that topic's page (`SubscribeForm.tsx`), not this management page.

---

### Phase 5 — Personalization & preferences

#### US-PREF-001 — Optional topic preferences

**Status:** 📋 Not started

**Note (added 2026-07-27):** don't conflate this with US-ALERT-003, which is done. US-ALERT-003 is an opt-in **email subscription** to a specific topic (explicit commitment, sends mail). This story is a lighter-touch, skippable **on-site preference** that reorders/highlights content for an anonymous visitor without sending anything — a genuinely different surface, and grepping the codebase (`app/`) turns up no "preference"-named UI or reordering logic anywhere. Still unbuilt.

**As a** new visitor
**I want** to optionally tell the site what I care about (housing, environment, public safety, etc.)
**So that** relevant meetings/topics are surfaced to me without me having to dig

PoC feedback: *"giving people options for preference is great — not making them HAVE to make that decision is great."* Preferences must be optional and skippable, never a gate in front of using the site.

**Acceptance Criteria:**
- [ ] AC-1.1: A preferences UI (e.g. on first visit or in a settings page) lets a user pick zero or more topics.
- [ ] AC-1.2: Skipping preferences entirely results in the same default experience as today — no degraded or blocked functionality.
- [ ] AC-1.3: Preferences influence ordering/highlighting on the city page (e.g. matching topics surfaced first) without hiding other content.

#### US-PREF-002 — "What's new since you last checked" digest

**Status:** 📋 Not started

**As a** resident following a specific local issue over time
**I want** a short digest of what's changed on topics I'm tracking
**So that** I can follow an issue's progress without re-reading everything

PoC feedback: *"you were concerned about local wastewater issues — these were things before, and these are things now."*

**Acceptance Criteria:**
- [ ] AC-2.1: Depends on US-PREF-001 (stated preferences) and/or US-ALERT-003 (watched topics).
- [ ] AC-2.2: Digest summarizes only new items since the user's last visit/notification, not the full history.

#### US-PREF-003 — Tune suggestions from behavior, not just stated preference

**Status:** 📋 Not started

**As a** product team
**I want** to track what users actually open/read (lightly, anonymized) vs. what they said they care about
**So that** suggestions improve over time and reflect real interest, not just a one-time form answer

PoC feedback distinguished **behavior vs. intent** explicitly as something to design for.

**Acceptance Criteria:**
- [ ] AC-3.1: Track view events on meetings/topics without requiring an account (session-scoped is acceptable for v1).
- [ ] AC-3.2: Surfaces a privacy-respecting explanation of what's tracked and why; no dark patterns.
- [ ] AC-3.3: Stated preferences remain user-overridable — behavior tuning augments, never silently overrides, explicit choices.

---

### Phase 5.5 — In-summary topic linking

#### US-SUMMARY-TOPIC-LINKS-001 — Hyperlink topic mentions in summaries to interest-area pages

**Status:** 📋 Not started

**As a** resident reading a meeting's TL;DR or key-decisions summary
**I want** a topic word (e.g. "housing", "short-term rental") that's mentioned in the summary to be a link
**So that** I can jump straight to that topic's interest-area page (or the specific moment in this meeting that discusses it) instead of re-reading the whole summary/transcript to find context

User-reported (2026-07-18), inspired by a real digest email: the July 15, 2026 Monterey Park summary mentions "housing-overlay ballot language," "short-term rental enforcement," "weed abatement," and "TOT ballot argument" — none of these are currently linked anywhere, even though `app/[state]/[city]/topics/[slug]` (interest-area pages) and the existing timecode-citation system (`[1]`-style `references` on `MeetingSummaryItem`, see `d54b66a`) already provide both plausible link targets.

**Open design question (needs a decision before implementation):** when a summary mentions a topic, should the link prefer:
  (a) the city's interest-area/topic page for that topic (`getInterestArea`/`TopicsPanel`), giving cross-meeting context, or
  (b) the specific transcript timestamp within *this* meeting that discusses it (reusing the existing `references`/timecode-citation machinery)?
The user's phrasing ("or fallback to the part of the meeting that discusses it") suggests (a) as primary with (b) as a fallback when no matching interest-area page exists for that city/topic — this needs confirming with the user before scoping acceptance criteria precisely, and likely needs a matching pass in `city-council-transcriber`'s summarizer (`src/interest_area_summarizer.py` already does agenda-only topic classification — a similar mention-span/topic-tagging step may need to run over generated summary text, not just agendas) so summary text arrives with topic spans already identified rather than being pattern-matched client-side in `city-council-transcripts`.

**Acceptance Criteria (draft — pending design decision above):**
- [ ] AC-1: Topic mentions within TL;DR/key-decisions summary text are detected and wrapped as links (exact mechanism TBD: transcriber-side tagging vs. client-side keyword matching against known interest areas).
- [ ] AC-2: Link target resolution: interest-area page if the city has one for that topic, else the in-meeting timestamp where it's discussed (pending confirmation of preferred order).
- [ ] AC-3: No link is rendered if neither an interest-area page nor a timestamp reference can be confidently resolved (avoid dead/wrong links — this is user-facing accuracy-sensitive, similar bar to the existing `references` citation system).

---

### Phase 6 — Highlight reels & social (lowest priority — explicitly "far down the line")

#### US-REEL-001 — Auto-generated highlight clips

**Status:** 📋 Not started

**As a** casual visitor
**I want** a short clip of the most important moment in a meeting
**So that** I can get the gist without reading or watching the whole thing

**Acceptance Criteria:**
- [ ] AC-1.1: Reuses existing timestamp data (`MeetingSummaryItem.startTimeSeconds`/`endTimeSeconds`, `MeetingSegment`) to identify clip boundaries — no new timestamping work needed.
- [ ] AC-1.2: Produces a short (under ~60s) video clip per key decision/motion, derived from the existing YouTube source.

#### US-REEL-002 — Shareable / embeddable clip pages

**Status:** 📋 Not started

**As a** resident who found something interesting
**I want** to share a specific clip via a link or embed it elsewhere
**So that** others can see the relevant moment without watching the full meeting

**Acceptance Criteria:**
- [ ] AC-2.1: Each clip gets its own shareable URL with OpenGraph/Twitter card metadata.
- [ ] AC-2.2: An embeddable `<iframe>` snippet is available for the clip.

#### US-REEL-003 — Social-ready clip exports

**Status:** 📋 Not started

**As a** resident active on social media
**I want** to post a council clip directly to social platforms
**So that** civic information reaches people who are "already there" rather than requiring them to visit the site first

PoC feedback: *"social media integration could help reach users already online."* Team flagged this as speculative/future-proofing, not a near-term commitment.

**Acceptance Criteria:**
- [ ] AC-3.1: Clip export format meets common platform aspect-ratio/duration constraints (e.g. vertical 9:16 for Reels/Shorts/TikTok, as a stretch).
- [ ] AC-3.2: Depends on US-REEL-001 being in place first.
