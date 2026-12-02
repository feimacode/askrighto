## Context

The reference is `feimacode/open-design-agent-kit` plus feima-infra PR #16 (1 Dec 2026). Open Design runs a `dev` branch, a "Dev publish" workflow that moves the `:dev` image tag, a dev gateway in `global_dev` that pulls `:dev` every 10 minutes, and `feima-design-next` plugins pointing at the dev gateway. Prod refuses the dev tag and auto-update. Ask Righto follows the same shape so the two repos work the same way.

## Decisions

1. **`dev` as the default branch, `main` = released.** This is the smallest change for contributors (PRs target the default branch) and keeps the existing `release.yml`, the bump script and the directory paths on `main`. The alternative, keeping `main` for development and adding a `release` branch, would move every listing path, so it was rejected.
2. **`:dev` moving tag plus auto-update on dev only.** Dev is always the head of `dev` and needs no deploy step. Prod deploys stay manual and pinned (`askrighto_version` must not be `latest` or `dev` in `global_prod`; the role fails if it is).
3. **A separate schema, not a separate database.** Rule 3 keeps one shared Azure PostgreSQL. `DATABASE_SCHEMA=askrighto_dev` works with no code change (migrations already create the named schema). A separate role confines dev to its own schema, so a dev migration can never touch prod.
4. **Energy sync off on dev.** One daily sync per environment would double requests to each retailer. Dev loads by hand (`sync-energy`) when someone needs fresh plans, or weekly at most.
5. **Second plugin, not a flag.** Hosts key a plugin by name. A separate `askrighto-next` lets a tester keep the listed plugin and the dev one side by side and tell their tools apart. `plugin.mjs` builds it from the same `publicSkills` with an override of `name`, `displayName` and `serverUrl`, and the zip checks get a dev variant (dev host allowed, `-next` name required).
6. **Dev serves all verticals.** The point of dev is to try what is not listed yet. The waiver of 28 Nov already covers these verticals being reachable. They stay out of every directory listing.

## Risks

- **Memory on the single VM.** Prod askrighto is at 768 MB, plus the two Open Design gateways and inkview. Mitigation: a 384 MB cap on dev, no health load on dev, and checking `free -m` on the VM first. If it doesn't fit, dev runs only when needed (`docker compose stop`).
- **Drift between `dev` and `main`.** Mitigation: merge `main` back into `dev` after every release, and put hotfixes on both.
- **Testers on the dev plugin see breaking changes.** That is expected. The plugin name and description say "next".

## Open questions for Iven

- Is the default-branch switch to `dev` fine, or should PRs keep targeting `main` with `dev` as an integration branch? Recommended: switch.
- Dev domain: `askrighto-dev.feimacode.com` (recommended, matching `design-dev`) or `dev.askrighto.feimacode.com`?
- Should the dev plugin be listed in the same marketplace file on `dev`, or in a separate marketplace repo, as `feima-design-next` may be?
