import assert from "node:assert/strict";
import { ROUTINE_ITEM_MAX_SECONDS, sectionTimesSlipped } from "../../app/lib/sectionTiming";

const s = (title: string, startTime: number, endTime: number) => ({ title, startTime, endTime });

// Monterey Park 2026-02-18, as published: a 48-minute roll call.
assert.equal(sectionTimesSlipped([s("Call to Order", 2354, 2564), s("Roll Call", 2564, 5454)]), true);
// 2026-04-15: a 76-minute flag salute.
assert.equal(sectionTimesSlipped([s("Flag Salute", 1230, 5783)]), true);

// Real business may run long, and a routine item may be short or untimed.
assert.equal(sectionTimesSlipped([s("Public Communications", 787, 4534), s("Roll Call", 600, 781)]), false);
assert.equal(sectionTimesSlipped([s("Roll Call", 0, 0)]), false);
assert.equal(sectionTimesSlipped([s("Roll Call", 0, ROUTINE_ITEM_MAX_SECONDS)]), false);
// Only the item itself, not business that mentions it.
assert.equal(sectionTimesSlipped([s("Policy on roll call votes", 0, 3000)]), false);
assert.equal(sectionTimesSlipped([]), false);

console.log("section-timing-check: ok");
