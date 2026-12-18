# Domain context

Short glossary for architecture and import rules in this repo. See [AGENTS.md](./AGENTS.md) for the feature layout.

## Server content and owner data

- **Owner data** comes from `src/content/owner-data.ts`, validated in `features/owner/owner-queries.ts` (`getOwnerData`).
- **Props-only rule:** Client Components (`"use client"`) must not import **values** from `*-queries.ts` files. They receive data from a parent Server Component or call a **server action** from `features/*/*-actions.ts`.

## Client / server import seam

- **Feature queries** (`@/features/*/*-queries`) are server-only. Client modules must not pull runtime code from there.
- **ESLint:** `boundary/no-server-value-imports-in-use-client` reports value imports from query modules in `"use client"` files. `import type` is still allowed.
- **Server actions** invoked from the client live in `features/*/*-actions.ts`.

## GitHub contributions month

- **Selected month** is URL state via `nuqs` (`?month=MM-YYYY`, e.g. `02-2026`). `resolveContributionsYearMonth` / `homeSearchParamsCache` read it; when omitted or invalid, the zoned current month is used (same omit-default pattern as `?tab=` → All).
- **Month bounds** come from `buildContributionsMonthSnapshot` / `parseContributionsMonthSnapshot` (journey start through current year).
- **Data loading** uses `getGithubContributionsForMonth` (`'use cache'`, `cacheLife('weeks')` for past months, `cacheLife('hours')` for the current month, per-month `cacheTag`). The server card starts the fetch as a `Promise` without awaiting; after a month change, the URL update (`push`, `shallow: false`) re-renders the card and starts a new promise. `ContributionsHeatmap` and `ContributionsCount` resolve it with `use()` inside Suspense.
- **Month navigation** uses a server wrapper + tiny client island (`month-calendar.tsx` → `month-calendar-client.tsx`). Soft `useQueryStates` owns the caption/chrome; URL writes use `push` + `shallow: false` (no `router.refresh`) so the heatmap Suspense re-renders from search params. PE keeps `DocumentAction` + `onSubmit`. `refreshContributionsMonthCache` `updateTag`s only when navigating **to** the current month. Retries call the same refresh action. `data-pending` on the form drives card pulse via `group/card`. Tab + main/image grid layouts share the same nuqs URL-state model (`tab` / `layout`); theme stays `localStorage`.

## Content readers vs app entry

- **`src/lib/content/*`** holds read/parse logic. Direct imports of `@/lib/content/projects` are restricted outside feature query files and tests.
- **Feature queries** map I/O errors and call readers; they use `import "server-only"`.

## Project MDX: read results and strictness

- **`readProject`** in `src/lib/content/projects.ts` returns a discriminated **`ReadProjectResult`** (`ok` | `missing` | `invalid`) instead of overloading `null`. Project queries map `missing` → `notFound()` (404) and `invalid` → throws **`InvalidProjectFrontMatterError`** (500 / error boundary).
- **Listing** (`readAllProjectSummaries`): invalid front matter is **strict** by default when `process.env.CI` is truthy or `process.env.NODE_ENV === "development"` (throws `InvalidProjectFrontMatterError`). In other environments it **skips** invalid files and logs. Set **`PROJECT_CONTENT_STRICT`** to `0` or `1` to override that default (tests use this for split coverage).
