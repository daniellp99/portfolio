# React Doctor false positives / waivers

## `react-doctor/server-auth-actions` on public cache refresh actions

**Outcome:** Waived with evidence (still visible in CLI; excluded from score / CI gate via `doctor.config.ts` surfaces).

**Locations:**

- `src/features/contributions/contributions-actions.ts` — `refreshContributionsMonthCache`

**Predicates observed:**

1. This portfolio has no signed-in user product or auth SDK; visitors are anonymous by design.
2. The action only `updateTag`s the public GitHub contributions cache for the current month. View state (tab / month / layout) lives in the URL via `nuqs`, not cookies.
3. Canonical rule guidance for `server-auth-actions` says to suppress **genuinely public actions** (contact form, newsletter, public search) and not to bolt on a no-op `auth()` call.
4. Inputs are range-checked integers; `updateTag` refreshes the owner’s public GitHub calendar cache only.

**Review / expiry:** Revisit if the site gains authenticated accounts, admin mutations, or privileged side effects in these actions.
