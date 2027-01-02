# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Next.js 16 application for managing and displaying city council transcripts. The project uses:
- Next.js 16.1.6 with App Router
- React 19.2.3
- TypeScript 5
- Tailwind CSS v4 with PostCSS
- ESLint 9 with Next.js config

## Git Workflow (do this first, every time)

**Always refresh from the remote before you start working.** Other contributors' PRs land on `main`; branching from a stale local `main` means building on outdated code.

```bash
git fetch origin --prune
git checkout main && git pull --ff-only origin main   # base branch up to date FIRST
git checkout -b <type>/<short-name>                    # then branch (feat/, fix/, perf/, chore/)
```

- **Never commit directly to `main`.** This repo uses branches + PRs (unlike `city-council-transcriber`, which is single-developer and commits straight to `main`).
- **Before pushing**, `git fetch origin` again; if `origin/main` moved, `git rebase origin/main` and re-run the gates.
- Use `--ff-only` when pulling. If it can't fast-forward, or the working tree is dirty, stop and ask rather than merging or stashing on your own.
- Run `npm run test:gates` (lint, build, checks) before pushing. `npm run build` also runs the gates that need no build or browser first, so a failing one stops the Vercel deploy; mark a new gate `"afterBuild": true` in `gates.json` if it needs a build, a browser or a database.
- **Don't merge PRs one at a time.** Every merge to `main` is a production deploy that re-renders the whole site from Neon (~80–85 MB of the 5 GB/month transfer). When a PR is ready, label it `batch-ready`; once a week (Thursday) `scripts/batch-prs.sh` builds one batch PR, which is merged by hand with **"Create a merge commit"**. Exceptions (site broken, security, time-sensitive content) merge alone. Full process: `docs/batch-merges.md`.
- Conventional commits (`feat:`, `fix:`, `perf:`, `docs:`, `test:`, `refactor:`); put the story ID in the subject when there is one (e.g. `FIX-NEON-COMPUTE-CACHING-001`).
- Track work in `prd.md` (a story under "Active Stories") before implementing.

## Database (Neon) conventions

The database is on Neon's **free plan: 100 CU-hours/month of compute, with a fixed 5-minute scale-to-zero.** Compute is billed by *active time*, so any DB read on a quiet hour costs a ≥5-minute wake regardless of how small the query is. Query optimization does not move this meter; **avoiding round-trips does.**

- **Don't add uncached DB reads to hot or crawler-facing paths** (the homepage, `sitemap.ts`, Server Actions, anything hit per keystroke). Cache them in the data layer with `unstable_cache` (see `getCities`, `getCitiesForNav`, `getSitemapCatalog`, `getSearchCorpusForCity` in `app/lib/cityData.ts`).
- **Cached values must be JSON-safe.** `unstable_cache` stores `JSON.stringify(result)` and returns `JSON.parse(...)` on a hit, so a `Date` is a `Date` on a cache miss and a *string* on a hit — TypeScript will not warn. Select primitives explicitly (no `omit`/whole-row returns) and use ISO strings for dates.
- Keep the cache key bounded: key by city, never by free-text user input.
- Keep `/api/revalidate`'s purge-list source (`getMeetingSlugsForCity`) **uncached** — a stale list silently skips invalidation.
- Vercel's Data Cache silently declines to store items over ~2 MB; check the size of anything you cache that grows with data.

## Development Commands

### Setup
```bash
npm install
```

### Development
```bash
npm run dev        # Start development server at http://localhost:3000
```

### Building
```bash
npm run build      # Create production build
npm start          # Run production build locally
```

### Linting
```bash
npm run lint       # Run ESLint
```

## Architecture

### Next.js App Router Structure
- `app/` - App Router pages and layouts
  - `layout.tsx` - Root layout with Geist fonts (sans and mono)
  - `page.tsx` - Home page component
  - `globals.css` - Global styles with Tailwind directives

### TypeScript Configuration
- Uses `@/*` path alias mapping to project root
- Strict mode enabled
- ESNext module resolution with bundler strategy
- React 19 JSX transform (`jsx: "react-jsx"`)

### Styling
- Tailwind CSS v4 via PostCSS (`@tailwindcss/postcss`)
- Dark mode support configured in components
- Geist font family (sans and mono variants) loaded via `next/font/google`

## Ralph Integration

This project uses Ralph, an autonomous AI development agent. Ralph-specific files are in `.ralph/`:

- `.ralph/PROMPT.md` - Ralph's development instructions and loop behavior
- `.ralph/@AGENT.md` - Build instructions and quality standards for Ralph
- `.ralph/@fix_plan.md` - Prioritized TODO list for Ralph's work
- `.ralph/specs/` - Project specifications and requirements
- `.ralph/logs/` - Loop execution logs

### Ralph Quality Standards
When working in this codebase and Ralph is active:
- 85% minimum code coverage for new features
- All tests must pass (100% pass rate)
- Use conventional commits: `feat:`, `fix:`, `docs:`, `test:`, `refactor:`
- Update `.ralph/@fix_plan.md` when completing tasks
- Push commits to remote regularly

## ESLint Configuration

Uses ESLint 9 flat config with:
- `eslint-config-next/core-web-vitals`
- `eslint-config-next/typescript`
- Ignores: `.next/`, `out/`, `build/`, `next-env.d.ts`

## Key Patterns

### Font Loading
The project uses `next/font/google` for optimized font loading with Geist Sans and Geist Mono. Fonts are loaded in `app/layout.tsx` and applied via CSS variables (`--font-geist-sans`, `--font-geist-mono`).

### Image Optimization
Uses Next.js `<Image>` component for optimized image loading. Static assets are in `public/`.

### TypeScript Paths
Import from project root using `@/` alias:
```typescript
import Component from "@/app/components/Component"
```

## Security

- **New outside scripts, images or embeds need adding to the Content-Security-Policy** in `next.config.ts`, or browsers block them.
- **Every Server Action is a public endpoint**, whichever page uses it. A new action or API route must check a key or token in its first statement, or be listed with a reason in `scripts/validate/public-surface-check.mjs` (runs as a gate and before every build). The site has no sign-in, so operator tools go in the transcriber's dashboard and call the keyed `/api/admin/*` routes.

Before committing each iteration, check and improve security:
- Never commit secrets, API keys, or credentials — use environment variables
- Validate and sanitize all user inputs at API route boundaries before processing
- Avoid `dangerouslySetInnerHTML` with any user-controlled content; use Next.js `<Image>` for images
- Keep dependencies up to date; run `npm audit` before shipping
