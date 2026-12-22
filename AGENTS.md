# Architecture

Feature-sliced Next.js 16 App Router. Domain code lives under `src/features/`.

## Features

| Folder                    | Domain                                      |
| ------------------------- | ------------------------------------------- |
| `features/owner/`         | Owner profile, branding, about/skills cards |
| `features/projects/`      | Project content, cards, detail page         |
| `features/home/`          | Main grid, layouts, tab switching, map      |
| `features/contributions/` | GitHub contribution calendar                |

## Layout

```
app/           — route composition only (Suspense, ViewTransition)
features/      — domain queries, actions, components
components/    — ui/ primitives + app-shell singletons
lib/           — content I/O, metadata, OG, schemas, utils
content/       — static MDX + owner data
```

## Rules

- Pages never fetch data directly; they compose feature components with `<Suspense>`.
- Pages stay synchronous; use `params.then()` for dynamic segments.
- Queries: `features/<domain>/<domain>-queries.ts` with `import 'server-only'` and `cache()`.
- Owner Zod schema: `features/owner/owner-schemas.ts` (kept separate from project schemas to avoid module init cycles).
- Actions: `features/<domain>/<domain>-actions.ts` with `'use server'` at top.
- Skeletons export alongside their component from the same file.
- Client components import actions directly; never import `*-queries.ts`.
- Raw `@/lib/content/*` imports only inside feature query files and tests.
- Prefer zero comments in `src/`; let types and structure carry intent.
- After making changes, run `bun run lint` and fix all errors.

## Version-matched Next.js docs

Installed Next.js ships docs at `node_modules/next/dist/docs/` (mirrors nextjs.org/docs). Prefer these over training data or the live site. MCP `nextjs_docs` points at the same bundle.

1. Search the index: `grep -i '<topic>' node_modules/next/dist/docs/llms.txt`
2. Open the matching path under `node_modules/next/dist/docs/`
3. If the term is missing from `llms.txt`, search the Markdown files themselves

Useful entry points: `app/guides/ai-agents.md`, `app/guides/mcp.md`, `app/guides/instant-navigation.md`, `messages/` for error pages.

## Runtime visibility (dev)

- Start (or reuse) the Turbopack dev server: `bun run dev`. PID/port/URL live in `.next/dev/lock`. Prefer the existing server instead of starting a second one.
- Browser warnings/errors forward to the terminal via `logging.browserToTerminal` in `next.config.js`.
- Framework view: `/_next/mcp` (enabled; `experimental.mcpServer: true`). Project `.mcp.json` wires `next-devtools-mcp`. Discover the server with `nextjs_index`, then call runtime tools through `nextjs_call`: `get_errors`, `get_logs`, `get_page_metadata`, `get_project_metadata`, `get_routes`, `get_server_action_by_id`, `get_compilation_issues`, `compile_route`, `get_request_insights`.
- Open the page under edit in a browser so `get_errors` and `get_page_metadata` have an active session.
- Browser view: install `agent-browser` (`npm i -g agent-browser@latest` when policy allows). With React DevTools enabled it exposes the DOM, console, network, Web Vitals, component tree, and pending Suspense boundaries. Cross-check that output against `/_next/mcp`.
- With Cache Components enabled, inspect a link's prefetched UI with the Navigation Inspector or Playwright `instant()`.

## Built-in guidance for errors

With Cache Components enabled, a blocking error presents labeled fixes (`stream`, `cache`, `block`). Follow the overlay or terminal prompt, read the matching page under `node_modules/next/dist/docs/messages/`, apply the canonical pattern, and verify at runtime. Production prerender failures: `next build --debug-prerender`.

## Verification commands

| Command                                     | When                                                   |
| ------------------------------------------- | ------------------------------------------------------ |
| `bun run lint`                              | After every change (required)                          |
| `bun run typecheck`                         | Before finishing TypeScript / route-type work          |
| `bun run knip`                              | After adding/removing exports or dependencies          |
| `bun run test`                              | Unit tests under `src/`                                |
| `bun run build`                             | Production compile / Cache Components validation       |
| `bun run build:e2e` then `bun run test:e2e` | Instant-navigation Playwright (`EXPOSE_TESTING_API=1`) |

While iterating in `next dev`, prefer MCP `get_compilation_issues` / `compile_route` over a full build for compile feedback.

## Skills

Framework knowledge comes from the bundled docs above. Skills cover multi-step workflows, not lookups.

Use skills Grok Build already has installed. Prefer Vercel plugin skills such as `nextjs`, `next-cache-components`, and `react-best-practices`, plus `modern-web-guidance` and `shadcn`.

Cache Components and Partial Prefetching are already adopted (`cacheComponents` / `partialPrefetching` in `next.config.js`).

## Testing / Instant navigation

- Unit tests: `bun run test` (under `src/`).
- Playwright `instant()` e2e (home → project prefetch lock): `bun run build:e2e` then `bun run test:e2e`. Requires `EXPOSE_TESTING_API=1` at build time (see `next.config.js`).

See [CONTEXT.md](./CONTEXT.md) for domain-specific notes.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, run `npx --no-install next internal agent-feedback-instructions` once from the directory whose `package.json` declares `next` without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->
