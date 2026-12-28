#!/usr/bin/env node

/** Validates app/lib/corrections.ts (FEAT-CORRECTIONS-LOG-001). */

import { spawnSync } from "node:child_process";

const r = spawnSync("npx", ["tsx", "scripts/validate/corrections-check.impl.ts"], { stdio: "inherit" });

process.exit(r.status ?? 1);
