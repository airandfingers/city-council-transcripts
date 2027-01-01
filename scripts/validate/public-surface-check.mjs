#!/usr/bin/env node

/**
 * CHORE-PUBLIC-SURFACE-GATE-001: everything a visitor can call is either
 * guarded or listed here on purpose.
 *
 * A Server Action is a public POST endpoint, whichever page uses it, and an
 * unguarded route handler is open to anyone. This check fails when one is
 * added without a guard or an entry below. It also runs before every
 * `npm run build` (the `prebuild` script), so a deploy can't skip it.
 *
 * Adding an entry is a decision: say why it's safe for a stranger to call it.
 */

import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, sep } from "node:path";
import { pathToFileURL } from "node:url";
import ts from "typescript";

/** file → exported Server Action → why a stranger may call it. */
export const PUBLIC_ACTIONS = {
  "app/actions/requestManageLink.ts": {
    requestManageLink: "emails only the address's own subscriber; rate limited",
  },
  "app/actions/requestTranscriptReview.ts": {
    requestTranscriptReview: "emails admins only; rate limited",
  },
  "app/actions/searchMeetings.ts": { searchMeetings: "read-only, published meetings" },
  "app/actions/subscribe.ts": { subscribe: "double opt-in; rate limited" },
  "app/actions/unsubscribe.ts": { unsubscribe: "needs the subscriber's token" },
  "app/actions/updateFrequency.ts": {
    updateSubscriptionFrequency: "needs the subscriber's token",
  },
};

/** file → number of inline `"use server"` functions, and why they're safe. */
export const INLINE_ACTIONS = {
  "app/subscriptions/page.tsx": {
    count: 2,
    why: "both call the token-checked actions above",
  },
};

/** file → why this route needs no key. */
export const PUBLIC_ROUTES = {
  "app/[state]/[city]/all-meetings/route.ts": "read-only, a city's published meetings",
  "app/meeting-tabs/[...slug]/route.ts": "read-only, a published meeting's tabs",
  "app/transcript-text/[...slug]/route.ts": "read-only, a published transcript",
  "app/api/cities/route.ts": "read-only list of cities",
  "app/api/contract/route.ts": "read-only data contract",
};

const METHODS = new Set(["GET", "HEAD", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"]);
/** The guard must be the handler's first statement and must return. */
const GUARD = /^if\s*\(\s*!\s*(?:isAuthorized\(\s*\w+\s*\)|\(\s*await\s+isCronAuthorized\(\s*\w+\s*\)\s*\))\s*\)\s*(?:\{\s*)?return\b/;

const hasDirective = (statements) => {
  for (const s of statements ?? []) {
    if (!ts.isExpressionStatement(s) || !ts.isStringLiteral(s.expression)) return false;
    if (s.expression.text === "use server") return true;
  }
  return false;
};
const isExported = (node) => node.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword);

/** Exported runtime names in a module → the function node, or null if it isn't one we can read. */
function runtimeExports(source) {
  const out = new Map();
  for (const s of source.statements) {
    if (ts.isFunctionDeclaration(s) && isExported(s)) out.set(s.name?.text ?? "default", s);
    else if (ts.isVariableStatement(s) && isExported(s)) {
      for (const d of s.declarationList.declarations) {
        const f = d.initializer;
        out.set(d.name.getText(source), f && (ts.isArrowFunction(f) || ts.isFunctionExpression(f)) ? f : null);
      }
    } else if (ts.isExportAssignment(s)) out.set("default", null);
    else if (ts.isExportDeclaration(s) && !s.isTypeOnly) {
      if (!s.exportClause || !ts.isNamedExports(s.exportClause)) out.set("*", null);
      else for (const e of s.exportClause.elements) if (!e.isTypeOnly) out.set(e.name.text, null);
    }
  }
  return out;
}

/** Problems in one file. `file` uses forward slashes, relative to the repo. */
export function problemsIn(file, text) {
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true);
  const problems = [];
  const exports = runtimeExports(source);

  if (hasDirective(source.statements)) {
    for (const name of exports.keys()) {
      if (!Object.hasOwn(PUBLIC_ACTIONS[file] ?? {}, name)) {
        problems.push(`${file}: Server Action "${name}" is callable by anyone and isn't in PUBLIC_ACTIONS`);
      }
    }
  }

  let inline = 0;
  const visit = (node) => {
    if (node.body && ts.isBlock(node.body) && hasDirective(node.body.statements)) inline++;
    ts.forEachChild(node, visit);
  };
  visit(source);
  const allowed = INLINE_ACTIONS[file]?.count ?? 0;
  if (inline !== allowed) {
    problems.push(`${file}: ${inline} inline Server Action(s), INLINE_ACTIONS allows ${allowed}`);
  }

  if (/(^|\/)route\.[jt]sx?$/.test(file) && !Object.hasOwn(PUBLIC_ROUTES, file)) {
    for (const [name, fn] of exports) {
      if (name !== "*" && !METHODS.has(name)) continue;
      const first = fn?.body && ts.isBlock(fn.body) ? fn.body.statements[0]?.getText(source) : undefined;
      if (!first || !GUARD.test(first)) {
        problems.push(`${file}: ${name} doesn't start with a key check and isn't in PUBLIC_ROUTES`);
      }
    }
  }

  if (/^app\/(.*\/)?admin\//.test(file) && !file.startsWith("app/api/")) {
    problems.push(`${file}: admin pages don't belong on the public site until it has a sign-in`);
  }
  return problems;
}

function* sourceFiles(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) yield* sourceFiles(path);
    else if (/\.[cm]?[jt]sx?$/.test(path)) yield path;
  }
}

/** The check has to catch what it exists for. */
function selfTest() {
  const guarded = `export async function POST(req: Request) { if (!isAuthorized(req)) { return x; } }`;
  const cases = [
    ["app/actions/new.ts", `"use server";\nexport async function erase() {}`, 1],
    ["app/actions/new.ts", `"use server";\nexport const erase = async () => {};`, 1],
    ["app/actions/new.ts", `"use server";\nexport { erase } from "./x";`, 1],
    ["app/actions/subscribe.ts", `"use server";\nexport async function erase() {}`, 1],
    ["app/x/page.tsx", `export default function P() { const a = async () => { "use server"; }; }`, 1],
    ["app/api/x/route.ts", `export async function POST(req: Request) { return erase(); }`, 1],
    ["app/api/x/route.ts", `export async function POST(req: Request) { erase(); if (!isAuthorized(req)) { return x; } }`, 1],
    ["app/api/x/route.ts", `export async function POST(req: Request) { if (!isAuthorized(req)) { log(); } }`, 1],
    ["app/api/x/route.ts", `export { POST } from "./y";`, 1],
    ["app/admin/x/page.tsx", `export default function P() {}`, 1],
    ["app/api/x/route.ts", guarded, 0],
    ["app/api/x/route.ts", `export async function GET(req: Request) { if (!(await isCronAuthorized(req))) { return x; } }`, 0],
  ];
  return cases
    .filter(([file, text, want]) => problemsIn(file, text).length !== want)
    .map(([file, text]) => `self-test failed: ${file}: ${text}`);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const problems = selfTest();
  const roots = ["app", "pages", "src"].filter((d) => existsSync(d));
  for (const root of roots) {
    for (const path of sourceFiles(root)) {
      problems.push(...problemsIn(path.split(sep).join("/"), readFileSync(path, "utf8")));
    }
  }
  for (const list of [PUBLIC_ACTIONS, INLINE_ACTIONS, PUBLIC_ROUTES]) {
    for (const file of Object.keys(list)) {
      if (!existsSync(file)) problems.push(`${file} is listed here but doesn't exist`);
    }
  }
  if (problems.length > 0) {
    console.error("Public surface check failed (CHORE-PUBLIC-SURFACE-GATE-001):");
    for (const p of problems) console.error(`  ${p}`);
    process.exit(1);
  }
  console.log("  ok   every Server Action and API route is guarded or listed as public");
}
