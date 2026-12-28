#!/usr/bin/env node

/** Validates app/lib/sectionTiming.ts (FIX-AGENDA-SECTION-SLIP-001). */

import { spawnSync } from "node:child_process";

const r = spawnSync("npx", ["tsx", "scripts/validate/section-timing-check.impl.ts"], { stdio: "inherit" });

process.exit(r.status ?? 1);
