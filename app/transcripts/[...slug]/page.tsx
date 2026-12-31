import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect, redirect } from "next/navigation";
import { cache, Suspense } from "react";
import prisma from "@/app/lib/prisma";
import { getCitiesForNav, isKnownMeeting, recoverMeetingLink } from "@/app/lib/cityData";
import { meetingTabsPath, resolveTranscriptSlug, transcriptPath, transcriptTextPath } from "@/app/lib/transcriptPath";
import type { MeetingUpcomingContent } from "@/app/lib/alerts";
import TopicsPanel from "@/app/components/TopicsPanel";
import type { Topic, Bullet } from "@/app/components/TopicsPanel";
import DocumentsPanel from "@/app/components/DocumentsPanel";
import VideoSyncProvider from "@/app/components/VideoSyncProvider";
import VideoPlayer from "@/app/components/VideoPlayer";
import DockableVideo from "@/app/components/DockableVideo";
import MomentCard from "@/app/components/MomentCard";
import LinkRecovery from "@/app/components/LinkRecovery";
import TranscriptViewer from "@/app/components/TranscriptViewer";
import EditableTitle from "@/app/components/EditableTitle";
import LazyMeetingTab from "@/app/components/LazyMeetingTab";
import AIDisclaimer from "@/app/components/AIDisclaimer";
import TimestampLink from "@/app/components/TimestampLink";
import AnnotatedText from "@/app/components/AnnotatedText";
import UnreviewedTranscriptNotice from "@/app/components/UnreviewedTranscriptNotice";
import RegisterCurrentCity from "@/app/components/RegisterCurrentCity";
import SubscribeForm from "@/app/components/SubscribeForm";
import AgendaItemsPanel from "@/app/components/AgendaItemsPanel";
import TldrToggle from "@/app/components/TldrToggle";
import MeetingOutline from "@/app/components/MeetingOutline";
import { agendaFromSectionTopics, agendaFromVersions, buildOutline } from "@/app/lib/outline";
import GlossaryTerm from "@/app/components/GlossaryTerm";
import { summaryTypeLabel, summaryTypeDescription } from "@/app/lib/labels";
import { resolveOffsetModel } from "@/app/lib/offset";
import { CONTACT_EMAIL } from "@/app/lib/siteUrl";
import { formatMeetingDate, titleIncludesDate, titleWithDate } from "@/app/lib/formatDate";
import { scheduledBadgeNow } from "@/app/lib/upcoming";
import ByMeetingDay from "@/app/components/ByMeetingDay";
import MaturityBadge from "@/app/components/MaturityBadge";
import MeetingAccuracyNotice from "@/app/components/MeetingAccuracyNotice";
import PioneerNotice from "@/app/components/PioneerNotice";
import { cityMaturity } from "@/app/lib/pipelineMaturity";

/** Types to exclude from the tabbed panel (shown elsewhere or not useful as tabs) */
const HIDDEN_SUMMARY_TYPES = new Set<string>(["PUBLIC_COMMENT_SUMMARY", "SUMMARY_BLOCK", "TLDR_BLOCK"]);

/** Mailbox for "request this summary" links when topic summaries aren't ready yet. */
const SUMMARY_REQUEST_EMAIL = CONTACT_EMAIL;

/**
 * Display order for the TLDR tabs — decisions and votes lead because
 * they're what most visitors actually came for; PoC feedback was to put
 * "the main takeaway" at the top rather than make people page through.
 */
const SUMMARY_TYPE_ORDER = [
  "TIMELINE_BULLET",
  "KEY_DECISION",
  "MOTION_AND_VOTE",
  "ACTION_ITEM",
  "PUBLIC_COMMENT",
];

// Cache indefinitely; invalidated on demand by POST /api/revalidate, which
// the publisher (src/publish.py) calls unconditionally for every meeting
// that passes its content-hash gate. Was a 7-day time-based window
// (FIX-NEON-EGRESS-CLIENT-001) — that still let every path go cold on any
// ISR-purging deploy, which a crawler with a full sitemap then re-reads
// from Neon in full (FIX-NEON-EGRESS-MEASURE-001). Publish-driven
// invalidation ties the Neon read to actual content changes instead of
// wall-clock time or deploy frequency.
export const revalidate = false;

// REQUIRED for `revalidate` to do anything at all on a route with no
// static segments known at build time — without this, Next.js classifies
// the route as fully dynamic (`ƒ` in the build output) and re-renders on
// every single request regardless of the `revalidate` value above, which
// silently no-ops it. Confirmed live against production (2026-08-06):
// every /transcripts/* request showed `x-vercel-cache: MISS` and `age: 0`
// since PR #29 merged (2026-08-03) — the original ISR fix has never
// cached anything. Root cause: this route never exported
// generateStaticParams. `return []` is deliberate, not a placeholder to
// "improve" later — a real param list here would reintroduce the exact
// build-time DB dependency `dynamic = "force-dynamic"` exists to avoid on
// app/sitemap.ts (confirmed by a failed build during this fix's
// verification). `dynamicParams` defaults to true, so every path still
// renders on first request and is cached from then on (FIX-NEON-EGRESS-MEASURE-001).
export async function generateStaticParams() {
  return [];
}

type Props = {
  params: Promise<{ slug: string[] }>;
};

async function resolveSlug(params: Props["params"]): Promise<string> {
  const { slug: segments } = await params;
  const { slug, redirectTo } = resolveTranscriptSlug(segments);
  if (redirectTo) permanentRedirect(redirectTo);
  return slug;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const slug = await resolveSlug(params);
  const meeting = await getMeeting(slug);
  if (!meeting) {
    // A cut-off link's "which meeting?" page must not be indexed.
    const recovery = await recoverMeetingLink(slug);
    return recovery && recovery.total > 1
      ? { title: "Which meeting did you mean?", robots: { index: false, follow: true } }
      : { title: "Transcript Not Found" };
  }
  // Meeting titles are scraped from each city's own source; some cities'
  // titles already spell out the date ("City Council Meeting — July 15,
  // 2026"), others don't ("City Council Regular Meeting"). Only append the
  // date from the authoritative `date` column when the title doesn't
  // already show one, so the tab/search/link-preview title always
  // distinguishes same-titled meetings without duplicating an existing date.
  return { title: titleWithDate(meeting.title, meeting.date) };
}

// One query per render: generateMetadata and the page share it via cache().
// A slug already known to be missing is a 404 without touching Neon. The
// check is cached per meeting, not read from the shared catalog, so this
// page carries only its own meeting's tag and a city refresh doesn't make
// every transcript page stale (FIX-NEON-PER-MEETING-REFRESH-001).
const getMeeting = cache(async (slug: string) => {
  if (!(await isKnownMeeting(slug))) return null;
  return prisma.meeting.findUnique({
    where: { slug },
    include: {
      // id/stateCode/slug/name/stateName are rendered (breadcrumb, header
      // city switcher via RegisterCurrentCity, subscribe form);
      // City.summary and recentMeetingsSummary are @db.Text and unused
      // here — dropping them avoids re-shipping city-wide prose on every
      // transcript-page hit.
      city: { select: { id: true, stateCode: true, slug: true, name: true, stateName: true } },
      // Transcript lines, segments and speaker summaries aren't read here:
      // the transcript and the hidden tabs load on demand from their own
      // cached URLs (FIX-TRANSCRIPT-LAZY-LOAD-001, FIX-MEETING-TABS-LAZY-001).
      // The counts decide which tabs to show.
      _count: { select: { segments: true, speakerSummaries: true } },
      // linkStatus/confidence/endTimeSeconds/segmentIndex/segmentIndexEnd/
      // meetingId are internal generation/linking metadata never rendered
      // (see the render loop below and AnnotatedText's title reference).
      // This was the one remaining bare `include:` on this query — every
      // sibling include here is select:-projected (FIX-NEON-EGRESS-CLIENT-001).
      summaryItems: {
        orderBy: { sortOrder: "asc" },
        select: {
          id: true,
          type: true,
          text: true,
          sortOrder: true,
          startTimeSeconds: true,
          timecodeLabel: true,
          speaker: true,
          position: true,
          notes: true,
          references: true,
        },
      },
      documents: {
        select: {
          id: true,
          title: true,
          url: true,
          documentType: true,
          associatedAgendaItem: true,
        },
      },
      // topicId/endTime/speakerPositions/tags/provider/model/generatedAt
      // are unused by the TL;DR summary cards below.
      topicSummaries: {
        orderBy: { sortOrder: "asc" },
        select: {
          id: true,
          topicId: true, // older meetings' "section_10_A" ids are the agenda (MeetingOutline)
          title: true,
          startTime: true,
          endTime: true, // MomentCard: which agenda item covers ?t=
          summaryText: true,
          keyPoints: true,
          speakers: true,
          outcome: true,
        },
      },
      // MomentCard (FEAT-MOMENT-CARD-001): the ongoing issues ("topics")
      // discussed in this meeting and where, to link a ?t= visitor onward.
      interestAreaStatuses: {
        where: { phase: "POSTMEETING", discussed: true },
        select: {
          startTimeSeconds: true,
          endTimeSeconds: true,
          interestArea: { select: { slug: true, name: true } },
        },
      },
      // revision/scrapedAt only drive the latest-revision-per-item
      // dedup/ordering above; not rendered.
      agendaItemVersions: {
        orderBy: [{ sourceItemId: "asc" }, { revision: "desc" }],
        select: {
          id: true,
          sourceItemId: true,
          itemNumber: true,
          title: true,
          description: true,
          documentUrls: true,
        },
      },
    },
  });
});

export default async function TranscriptPage({ params }: Props) {
  const slug = await resolveSlug(params);
  const meeting = await getMeeting(slug);

  if (!meeting) {
    // FIX-TRUNCATED-LINKS-001: a cut-off link (e.g. ".../transcripts/2026-0...")
    // is a prefix of real meeting URLs. One match → go there (307: it's a
    // guess, not a permanent move); several → let the visitor pick; none →
    // 404. All from the cached catalog, no Neon query.
    const recovery = await recoverMeetingLink(slug);
    if (recovery && recovery.total === 1) redirect(transcriptPath(recovery.matches[0].slug));
    if (recovery && recovery.total > 1) {
      return <LinkRecovery {...recovery} cities={await getCitiesForNav()} />;
    }
    notFound();
  }

  // Pre-meeting agenda content (see AgendaItemVersion — populated by the
  // transcriber's upcoming-meeting scraper before a transcript exists).
  // Keep only the latest revision per item; superseded once real
  // per-item summaries (segments) exist post-transcription.
  const latestAgendaItems = (() => {
    const seen = new Set<string>();
    const items: (typeof meeting.agendaItemVersions)[number][] = [];
    for (const item of meeting.agendaItemVersions) {
      if (seen.has(item.sourceItemId)) continue;
      seen.add(item.sourceItemId);
      items.push(item);
    }
    // Agenda order: the publisher inserts a scrape's items in agenda order,
    // so the first revision's row id is the position (sourceItemId, a
    // CivicClerk id, is not: lettered sub-items sort after every heading).
    const firstId = new Map<string, number>();
    for (const v of meeting.agendaItemVersions) {
      firstId.set(v.sourceItemId, Math.min(firstId.get(v.sourceItemId) ?? Infinity, v.id));
    }
    return items.sort((a, b) => firstId.get(a.sourceItemId)! - firstId.get(b.sourceItemId)!);
  })();
  const showPreMeetingAgenda = meeting._count.segments === 0 && latestAgendaItems.length > 0;

  // Pre-meeting, agenda-based TL;DR/summary (bite/snack/meal tiers). Already
  // generated for the subscriber alert email by the transcriber's
  // upcoming_summarizer.py and persisted as a MEETING_UPCOMING Alert's
  // content -- this reads the same content rather than regenerating it.
  // createMeetingUpcomingAlert() (city-council-transcripts/app/lib/alerts.ts)
  // cancels any prior non-terminal alert before creating a fresh one, so the
  // latest non-CANCELED row is always the freshest tiers; excluding CANCELED
  // explicitly rather than relying on createdAt ordering alone guards against
  // a future manual cancellation with no superseding create.
  //
  // Regeneration is one-shot: the scraper's upcoming_alert_sent.json
  // sentinel means tiers are generated once, ever, per meeting, and never
  // refreshed if the agenda is later amended -- see
  // FIX-MP-SAMEDAY-MEETING-COLLISION-001's follow-up plan. That's a
  // pre-existing property of the alert pipeline (the subscriber email has
  // the same limitation); the caption on this content says so explicitly
  // rather than presenting it as a verified recap.
  const preMeetingSummary = await (async () => {
    if (meeting.status !== "SCHEDULED") return null;
    const alert = await prisma.alert.findFirst({
      where: { meetingId: meeting.id, type: "MEETING_UPCOMING", status: { not: "CANCELED" } },
      orderBy: { createdAt: "desc" },
      select: { content: true },
    });
    if (!alert) return null;
    const content = alert.content as MeetingUpcomingContent;
    // agendaAvailable: false is the "on the calendar, nothing posted yet"
    // placeholder tier -- it adds no information over the existing
    // "hasn't happened yet" copy, so it's treated the same as no alert.
    return content.agendaAvailable ? content : null;
  })();

  // Build topics from summary items, grouped by type
  const topicMap = new Map<string, Bullet[]>();
  for (const item of meeting.summaryItems) {
    if (HIDDEN_SUMMARY_TYPES.has(item.type)) continue;
    const list = topicMap.get(item.type) ?? [];
    // For action items, show only the start time portion of the timecode
    // range (e.g. "7:17 - 9:20" -> "7:17"). Guard against a leading dash
    // ("-1:23", or any label the range-splitter regex matches at position
    // 0) producing an empty string, which TimestampLink would otherwise
    // render as a blank clickable link (FIX-TIMESTAMP-LABEL-EMPTY-001) --
    // fall back to the original label rather than an empty split segment.
    let label = item.timecodeLabel;
    if (item.type === "ACTION_ITEM" && label) {
      const start = label.split(/\s*-\s*/)[0];
      label = start.trim() ? start : label;
    }
    list.push({
      text: item.text,
      timecodeLabel: label,
      startTimeSeconds: item.startTimeSeconds,
      speaker: item.speaker,
      position: item.position,
      references: item.references,
    });
    topicMap.set(item.type, list);
  }
  const topics: Topic[] = Array.from(topicMap.entries())
    .map(([type, bullets]) => ({
      type,
      label: summaryTypeLabel(type),
      description: summaryTypeDescription(type),
      bullets,
    }))
    .sort((a, b) => {
      const ai = SUMMARY_TYPE_ORDER.indexOf(a.type);
      const bi = SUMMARY_TYPE_ORDER.indexOf(b.type);
      if (ai === -1 && bi === -1) return 0;
      if (ai === -1) return 1;
      if (bi === -1) return -1;
      return ai - bi;
    });

  // SUMMARY_BLOCK items: one row per prose sentence/block, optionally
  // carrying a video timestamp (startTimeSeconds) or a document citation
  // (notes = title, position = URL) as a source reference. When present
  // these replace the plain prose rendering; meeting.summary stays as
  // fallback for meetings summarized before this feature.
  const summaryBlocks = meeting.summaryItems
    .filter((item) => item.type === "SUMMARY_BLOCK")
    .sort((a, b) => a.sortOrder - b.sortOrder);

  // TLDR_BLOCK: single row carrying the logline with an optional timestamp
  // anchor pointing to the most important moment in the meeting.
  const tldrBlock = meeting.summaryItems.find((item) => item.type === "TLDR_BLOCK");

  // Prefer the generic videoUrl/videoProvider fields; fall back to the
  // legacy youtubeUrl/granicusUrl fields for older records not yet re-exported.
  const videoUrl = meeting.videoUrl
    ?? meeting.youtubeUrl
    ?? meeting.granicusUrl
    ?? null;
  const videoProvider = meeting.videoProvider
    ?? (meeting.youtubeUrl ? "youtube" : null)
    ?? (meeting.granicusUrl ? "granicus" : null)
    ?? null;
  // Both fields are required for the player to actually render below
  // (FEAT-VIDEO-POSTER-001 found rows with a bare videoUrl and no
  // videoProvider) — used to size the Video/Documents row
  // (FIX-MEETING-LAYOUT-ALIGNMENT-001 AC-3) so a missing video doesn't
  // leave a dead grid column.
  const hasVideo = Boolean(videoUrl && videoProvider);

  // Timestamp-seeking offset model — only meaningful for YouTube right now
  // (it maps reference/transcript time to YouTube player time). Gate on
  // videoProvider so a granicus/mp4 meeting that happens to carry a stale
  // youtube offset (e.g. re-sourced away from YouTube after calibration)
  // never has it misapplied (FIX-TIMECODE-SEEK-GRANICUS-001).
  const offsetModel = videoProvider === "youtube"
    ? resolveOffsetModel(meeting.youtubeOffsetModel, meeting.youtubeOffsetSeconds)
    : null;

  // FEAT-MEETING-OUTLINE-001: the Timeline tab drawn as the agenda, each
  // timeline moment under its agenda item and unmatched ones on their own
  // line. Falls back to the flat list when there's no agenda to match.
  const timelineTopic = topics.find((t) => t.type === "TIMELINE_BULLET");
  if (timelineTopic) {
    const agenda = meeting.agendaItemVersions.length > 0
      ? agendaFromVersions(meeting.agendaItemVersions)
      : agendaFromSectionTopics(meeting.topicSummaries);
    const outline = buildOutline(agenda, timelineTopic.bullets);
    if (outline) timelineTopic.content = <MeetingOutline rows={outline} offsetModel={offsetModel} />;
  }

  // FIX-UPCOMING-PAST-DAY-001: SCHEDULED copy depends on whether the
  // meeting's day has passed in the city; ByMeetingDay rechecks in the
  // browser because this page stays cached until the next publish.
  const tabsUrl = meetingTabsPath(meeting.slug);

  const scheduledDayProps = {
    date: meeting.date.toISOString(),
    stateCode: meeting.city.stateCode,
    serverBadge: meeting.status === "SCHEDULED"
      ? scheduledBadgeNow(meeting.date, meeting.city.stateCode)
      : null,
  };

  // FEAT-TLDR-SUMMARY-TOGGLE-001: the prose Summary lives behind the
  // TL;DR's expand icon instead of in its own full-width section. Only
  // prose moves; the topic-card and empty-state fallbacks stay below.
  const summaryProse =
    summaryBlocks.length > 0 || meeting.summary ? (
    <div className="space-y-3 text-gray-700 dark:text-gray-300 max-w-prose">
      {summaryBlocks.length > 0
        ? summaryBlocks.map((block) => {
            const hasReferences =
              Array.isArray(block.references) && block.references.length > 0;
            return (
              <p key={block.id} className="flex gap-2 items-start">
                <AnnotatedText
                  text={block.text}
                  references={block.references}
                  offsetModel={offsetModel}
                  scrollTargetId="full-transcript"
                  openDetailsId="full-transcript"
                  className="flex-1"
                />
                {!hasReferences &&
                  (block.startTimeSeconds != null ? (
                    <TimestampLink
                      seconds={block.startTimeSeconds}
                      label={block.timecodeLabel ?? undefined}
                      openDetailsId="full-transcript"
                      scrollTargetId="full-transcript"
                      offsetModel={offsetModel}
                      className="shrink-0 text-xs text-blue-500 dark:text-blue-400 hover:underline mt-1"
                    />
                  ) : block.position ? (
                    <a
                      href={block.position}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="shrink-0 text-xs text-blue-500 dark:text-blue-400 hover:underline mt-1"
                      title={block.notes ?? undefined}
                    >
                      [source]
                    </a>
                  ) : null)}
              </p>
            );
          })
        : meeting.summary!.split(/\n\n+/).map((para, i) => (
            <p key={i}>{para}</p>
          ))}
    </div>
    ) : meeting.topicSummaries.length === 0 && meeting.status === "SCHEDULED" && preMeetingSummary ? (
    <div className="max-w-prose">
      <div className="space-y-3 text-gray-700 dark:text-gray-300 mb-3">
        {preMeetingSummary.meal.split(/\n\n+/).map((para, i) => (
          <p key={i}>{para}</p>
        ))}
      </div>
      <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">
        Based on the published agenda, not yet reviewed against what actually happened —
        check back after the meeting for the transcript-verified summary.
      </p>
      <SubscribeForm
        kind="CITY_UPDATES"
        cityId={meeting.city.id}
        cityName={meeting.city.name}
        compact
      />
    </div>
    ) : null;

  return (
    <main className="min-h-screen p-8">
      {/* Tells the persistent header (SiteHeader) which city this page
          belongs to — its URL alone doesn't encode one, see the city
          field's select comment above. */}
      <RegisterCurrentCity city={meeting.city} />

      <div className="flex items-center gap-3 mb-8 flex-wrap">
        {/* City breadcrumb */}
        <Link
          prefetch={false}
          href={`/${meeting.city.stateCode}/${meeting.city.slug}`}
          className="text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap"
        >
          {meeting.city.name}
        </Link>
        {/* SITE-PIPELINE-MATURITY-001 */}
        <MaturityBadge level={cityMaturity(meeting.city.stateCode, meeting.city.slug).level} cityName={meeting.city.name} />

        <span className="text-gray-400 dark:text-gray-500 select-none">/</span>

        {/* Meeting title */}
        <EditableTitle meetingId={meeting.id} initialTitle={meeting.title} />

        {/* Some cities' scraped titles don't say what day the meeting is/was
            ("City Council Regular Meeting") — show the authoritative date
            column alongside the title, but only when the title doesn't
            already spell it out (some cities' titles do), to avoid showing
            the same date twice. */}
        {!titleIncludesDate(meeting.title) && (
          <span className="text-sm text-gray-500 dark:text-gray-400 whitespace-nowrap">
            {formatMeetingDate(meeting.date)}
          </span>
        )}

        {meeting.status === "SCHEDULED" && (
          <ByMeetingDay
            {...scheduledDayProps}
            upcoming={
              <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 whitespace-nowrap">
                Upcoming meeting
              </span>
            }
            pending={
              <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200 whitespace-nowrap">
                Meeting held — transcript pending
              </span>
            }
          />
        )}
        {meeting.status === "OCCURRED" && (
          <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200 whitespace-nowrap">
            Meeting held — transcript pending
          </span>
        )}
        {meeting.status === "NO_RECORDING" && (
          <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-gray-200 text-gray-700 dark:bg-gray-800 dark:text-gray-300 whitespace-nowrap">
            No recording published
          </span>
        )}
        {meeting.status === "CANCELED" && (
          <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-gray-200 text-gray-700 dark:bg-gray-800 dark:text-gray-300 whitespace-nowrap">
            Canceled
          </span>
        )}

        {/* Push external links to the right */}
        <div className="flex-1" />

        {videoUrl && (
          <a
            href={videoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 whitespace-nowrap"
          >
            Video
            <img
              src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKCAYAAACNMs+9AAAAQElEQVR42qXKwQkAIAxDUUdxtO6/RBQkQZvSi8I/pL4BoGw/XPkh4XigPmsUgh0626AjRsgxHTkUThsG2T/sIlzdTsp52kSS1wAAAABJRU5ErkJggg=="
              alt=""
              className="inline w-2.5 h-2.5 dark:invert"
            />
          </a>
        )}
      </div>

      {meeting.status === "SCHEDULED" && meeting.agendaLastFetchedAt && (
        <p className="-mt-6 mb-8 text-xs text-gray-500 dark:text-gray-400">
          Agenda last updated{" "}
          {meeting.agendaLastFetchedAt.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            hour: "numeric",
            minute: "2-digit",
          })}
        </p>
      )}

      {cityMaturity(meeting.city.stateCode, meeting.city.slug).level === 1 && (
        <PioneerNotice
          className="-mt-4 mb-8"
          cityKey={`${meeting.city.stateCode.toLowerCase()}/${meeting.city.slug}`}
          cityName={meeting.city.name}
          contactEmail={CONTACT_EMAIL}
          sinceLabel={(() => {
            const since = cityMaturity(meeting.city.stateCode, meeting.city.slug).since;
            return since ? formatMeetingDate(new Date(`${since}T00:00:00Z`)) : null;
          })()}
        />
      )}

      <MeetingAccuracyNotice
        slug={meeting.slug}
        contactEmail={CONTACT_EMAIL}
        className="-mt-4 mb-8"
      />

      {/* FEAT-MOMENT-CARD-001: opened at ?t= (from a video), say what that
          moment was about before anything else. useSearchParams() needs a
          Suspense boundary on this statically generated route (see the
          VideoPlayer note below). */}
      <Suspense fallback={null}>
        <MomentCard
          topics={meeting.topicSummaries}
          areas={meeting.interestAreaStatuses.map((s) => ({
            slug: s.interestArea.slug,
            name: s.interestArea.name,
            startTimeSeconds: s.startTimeSeconds,
            endTimeSeconds: s.endTimeSeconds,
          }))}
          topicsBasePath={`/${meeting.city.stateCode.toLowerCase()}/${meeting.city.slug}/topics`}
        />
      </Suspense>

      {/* TLDR: the main takeaway leads, ahead of the full transcript.
          PoC feedback: "we always want to put the TLDR at the top." */}
      <VideoSyncProvider>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10">
        <TldrToggle
          summary={summaryProse}
          defaultExpanded={!meeting.logline && !preMeetingSummary}
          tldr={
            meeting.logline ? (
              <div className="space-y-2">
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed max-w-prose">
                  <AnnotatedText
                    text={meeting.logline ?? ""}
                    references={tldrBlock?.references}
                    offsetModel={offsetModel}
                    scrollTargetId="full-transcript"
                    openDetailsId="full-transcript"
                  />
                </p>
                {!(Array.isArray(tldrBlock?.references) && tldrBlock.references.length > 0) &&
                  tldrBlock?.startTimeSeconds != null && (
                  <TimestampLink
                    seconds={tldrBlock.startTimeSeconds}
                    label={tldrBlock.timecodeLabel ?? undefined}
                    openDetailsId="full-transcript"
                    scrollTargetId="full-transcript"
                    offsetModel={offsetModel}
                    className="text-xs text-blue-500 dark:text-blue-400 hover:underline"
                  />
                )}
              </div>
            ) : preMeetingSummary ? (
              <div className="space-y-2">
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed max-w-prose">
                  {preMeetingSummary.bite}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Based on the published agenda — check back after the meeting for the reviewed summary.
                </p>
              </div>
            ) : (
              <p className="text-gray-500 dark:text-gray-400">
                No summary available for this meeting yet.
              </p>
            )
          }
        />

        <section>
          <TopicsPanel topics={topics} heading="" offsetModel={offsetModel} />
        </section>
      </div>

      {/* Summary: a 1-5 min read that bridges the one-line TL;DR and the
          full transcript. The prose version sits behind the TL;DR's
          expand icon (TldrToggle); this section only renders the fallbacks to per-topic cards
          for the older pipeline, then to a request/subscribe prompt when
          nothing has been generated yet. Every piece links to its moment
          in the video/transcript. */}
      {summaryProse == null && (
      <section className="mb-10">
        <h2 className="text-2xl font-semibold mb-4">Summary</h2>
        {meeting.topicSummaries.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {meeting.topicSummaries.map((topic) => {
              const keyPoints = Array.isArray(topic.keyPoints)
                ? (topic.keyPoints as string[])
                : [];
              const speakerList = Array.isArray(topic.speakers)
                ? (topic.speakers as (string | { name: string })[])
                : [];
              const speakerNames = speakerList.map((s) =>
                typeof s === "string" ? s : s.name,
              );
              return (
                <div
                  key={topic.id}
                  className="border border-gray-200 dark:border-gray-700 rounded-lg p-4"
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h3 className="font-semibold">{topic.title}</h3>
                    <TimestampLink
                      seconds={topic.startTime}
                      openDetailsId="full-transcript"
                      scrollTargetId="full-transcript"
                      offsetModel={offsetModel}
                    />
                  </div>
                  {topic.summaryText && (
                    <p className="text-sm text-gray-700 dark:text-gray-300 mb-2">
                      {topic.summaryText}
                    </p>
                  )}
                  {keyPoints.length > 0 && (
                    <ul className="list-disc list-inside text-sm text-gray-600 dark:text-gray-400 space-y-1 mb-2">
                      {keyPoints.map((kp, i) => (
                        <li key={i}>{kp}</li>
                      ))}
                    </ul>
                  )}
                  {topic.outcome && (
                    <p className="text-sm font-medium text-green-700 dark:text-green-400">
                      Outcome: {topic.outcome}
                    </p>
                  )}
                  {speakerNames.length > 0 && (
                    <p className="text-xs text-gray-400 mt-2">
                      Speakers: {speakerNames.join(", ")}
                    </p>
                  )}
                  <a
                    href="#reference"
                    className="inline-block mt-2 text-xs text-blue-500 dark:text-blue-400 hover:underline"
                  >
                    View documents &amp; minutes ↓
                  </a>
                </div>
              );
            })}
          </div>
        ) : meeting.status === "SCHEDULED" ? (
          <div className="border border-dashed border-gray-300 dark:border-gray-700 rounded-lg p-6 max-w-2xl">
            <ByMeetingDay
              {...scheduledDayProps}
              upcoming={
                <p className="text-gray-700 dark:text-gray-300 mb-3">
                  This meeting hasn&apos;t happened yet, so there&apos;s nothing to summarize —
                  once it&apos;s held and transcribed, a summary will appear here.
                </p>
              }
              pending={
                <p className="text-gray-700 dark:text-gray-300 mb-3">
                  This meeting has been held, but its recording hasn&apos;t been transcribed
                  yet — a summary will appear here once it is.
                </p>
              }
              old={
                <p className="text-gray-700 dark:text-gray-300 mb-3">
                  There&apos;s no transcript or summary for this meeting.
                </p>
              }
            />
            <SubscribeForm
              kind="CITY_UPDATES"
              cityId={meeting.city.id}
              cityName={meeting.city.name}
              compact
            />
          </div>
        ) : meeting.status === "NO_RECORDING" ? (
          <div className="border border-dashed border-gray-300 dark:border-gray-700 rounded-lg p-6 max-w-2xl">
            <p className="text-gray-700 dark:text-gray-300 mb-3">
              This meeting was held, but no recording was ever published — there&apos;s no
              video or transcript to summarize. Check the Documents tab for the agenda and
              any minutes the city posted.
            </p>
            <SubscribeForm
              kind="CITY_UPDATES"
              cityId={meeting.city.id}
              cityName={meeting.city.name}
              compact
            />
          </div>
        ) : (
          <div className="border border-dashed border-gray-300 dark:border-gray-700 rounded-lg p-6 max-w-2xl">
            <p className="text-gray-700 dark:text-gray-300 mb-3">
              We haven&apos;t generated a summary for this meeting yet.
            </p>
            <div className="flex flex-col sm:flex-row sm:items-start gap-4">
              <a
                href={`mailto:${SUMMARY_REQUEST_EMAIL}?subject=${encodeURIComponent(
                  `Summary request: ${meeting.title}`,
                )}`}
                className="text-sm text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap"
              >
                Request this summary →
              </a>
              <SubscribeForm
                kind="CITY_UPDATES"
                cityId={meeting.city.id}
                cityName={meeting.city.name}
                compact
                className="flex-1"
              />
            </div>
          </div>
        )}
      </section>
      )}

      {/* Video + Documents: the two things people actually come here for.
          lg:grid-cols-2 only when there's a video to show -- otherwise
          Documents alone fills the row instead of leaving a dead second
          column next to it (FIX-MEETING-LAYOUT-ALIGNMENT-001 AC-3). */}
      <div className={`grid grid-cols-1 ${hasVideo ? "lg:grid-cols-2" : ""} gap-8 mb-10`}>
          {/* Video */}
          {videoUrl && videoProvider && (
            <section className="min-w-0">
              <h2 id="video" className="text-2xl font-semibold mb-4">Video</h2>
              {/* VideoPlayer uses useSearchParams() (offset-model query-param
                  overrides). Client hooks like this require a Suspense
                  boundary — without one, Next.js bails the *entire page*
                  out to full client-side rendering, which is silently
                  tolerated on a fully dynamic (`ƒ`) route but becomes a
                  hard 500 once the route is statically generated (`●`,
                  via generateStaticParams — FIX-NEON-EGRESS-MEASURE-001).
                  Surfaced by adding generateStaticParams during that fix's
                  local verification; this bug predates it. */}
              {/* DockableVideo: a citation click plays the moment in a corner
                  mini-player instead of scrolling the page down here
                  (FEAT-TRANSCRIPT-DOCK-PLAYER-001). */}
              <DockableVideo>
                <Suspense fallback={<div className="aspect-video bg-gray-100 dark:bg-gray-800 rounded animate-pulse" />}>
                  <VideoPlayer videoUrl={videoUrl} videoProvider={videoProvider} />
                </Suspense>
              </DockableVideo>
            </section>
          )}

          {/* Minutes & Documents. id="reference" kept as-is (not renamed to
              e.g. "documents") so the "View documents & minutes ↓" anchor
              above and any external links to #reference keep landing here
              (FIX-REFERENCE-HEADING-001 AC-2) -- only the visible heading
              text changed, to match what this section actually holds.
              Don't confuse this with MeetingSummaryItem.references (the
              inline-citation JSON powering AnnotatedText) -- unrelated
              "reference" with the same name, never itself labeled in the
              UI (AC-3). */}
          <section id="reference">
            <h2 className="text-2xl font-semibold mb-4">
              Documents &amp; <GlossaryTerm id="minutes" />
            </h2>
            <DocumentsPanel
              minutes={
                meeting.minutesText ? (
                  <LazyMeetingTab url={tabsUrl} kind="minutes" minutesUrl={meeting.minutesUrl} />
                ) : null
              }
              minutesUrl={meeting.minutesUrl}
              documents={meeting.documents}
              sourceUrl={meeting.sourceUrl}
              extraTabs={[
                ...(meeting._count.segments > 0
                  ? [
                      {
                        label: "Agenda",
                        content: (
                          <LazyMeetingTab url={tabsUrl} kind="agenda" offsetModel={offsetModel} />
                        ),
                      },
                    ]
                  : showPreMeetingAgenda
                    ? [
                        {
                          label: "Agenda",
                          description:
                            "Scraped ahead of the meeting — check back after it's held for the full discussion summary.",
                          content: <AgendaItemsPanel items={latestAgendaItems} />,
                        },
                      ]
                    : []),
                ...(meeting._count.speakerSummaries > 0
                  ? [
                      {
                        label: "Council Members & Votes",
                        description:
                          "Who spoke, what they proposed or voted on, and where they stood on each topic.",
                        content: (
                          <LazyMeetingTab url={tabsUrl} kind="speakers" />
                        ),
                      },
                    ]
                  : []),
              ]}
            />
          </section>
        </div>

        {/* Full transcript: kept as a reference, not the first thing people
            read. Collapsed by default — "the transcript is good proof of
            what happened, but no one is going to read the whole thing."
            Full-width and below Video/Documents (not a 3rd grid column
            beside them, FIX-MEETING-LAYOUT-ALIGNMENT-001 AC-3) -- a
            collapsed one-line summary stretched to match a much taller
            sibling column left a large dead-looking gap under it, and an
            *expanded* transcript reads better at full page width than
            squeezed into a third of it. */}
        {/* Only a published meeting has transcript lines; agenda-only and
            upcoming meetings would get an empty viewer and a link to an
            empty plain page (same test as the sitemap's hasTranscript). */}
        {meeting.status === "PUBLISHED" && (
        <details id="full-transcript" className="group">
          <summary className="cursor-pointer text-2xl font-semibold mb-4 list-none flex items-center gap-2 flex-wrap">
            <span aria-hidden="true" className="text-base text-gray-400 group-open:rotate-90 transition-transform inline-block">▶</span>
            Transcript
            {!meeting.transcriptReviewed && (
              <UnreviewedTranscriptNotice meetingId={meeting.id} />
            )}
          </summary>
          <p className="mb-3 text-sm text-gray-500 dark:text-gray-400">
            <a href={transcriptTextPath(meeting.slug)} className="text-blue-600 dark:text-blue-400 hover:underline">
              Read the transcript as a plain page
            </a>
          </p>
          <TranscriptViewer
            textUrl={transcriptTextPath(meeting.slug)}
            offsetModel={offsetModel}
          />
        </details>
        )}
      </VideoSyncProvider>

      <AIDisclaimer />
    </main>
  );
}
