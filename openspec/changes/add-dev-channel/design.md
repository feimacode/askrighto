## Context

The reference is `feimacode/open-design-agent-kit` on `dev`: `docs/contributing/releasing.md` ("Branches and channels", "Releasing from dev"), `.github/workflows/dev-publish.yml`, `scripts/next-channel.mjs` (with its test) and the `pr-source` job in `ci.yml`. feima-infra PR #16 runs its dev host (`design-dev.feimacode.com`, global_dev, `:dev` and a 10-minute pull timer). Ask Righto copies the shape, so both repos are released the same way.

## Decisions

1. **`main` default and stable, `dev` for work.** This is the same as open-design. Marketplaces and the Claude directory read the default branch, so flipping the default branch would point listed users at preview code.
2. **A separate next repo, not a second plugin in this repo.** Open-design writes `feima-design-next` from each dev build. Keeping the preview plugin out of this repo means no file here ever names the dev host, and `check-plugin-zips` keeps its single-host rule. `next-channel.mjs` builds from `plugin/` and overrides `name` (`askrighto-next`), `displayName` ("Ask Righto next"), the server URL and the version.
3. **A nightly build when `dev` moved, plus a manual run.** This replaces a build on every push. It matches open-design, saves CI and VM pulls, and gives one preview version a day.
4. **Dev version `X.Y.Z-dev.N`, versions stamped in the CI checkout only.** Ask Righto has no npm, so "already released" is checked against git tags (`vX.Y.Z` exists → next minor). The server reports this version at `/healthz`, so a smoke check on dev can confirm the pull.
5. **One shared database, a separate schema and role.** Rule 3 keeps one shared Azure PostgreSQL. `DATABASE_SCHEMA=askrighto_dev` needs no code change, and a role with rights on that schema alone keeps dev migrations away from prod.
6. **Dev serves every vertical; energy sync off.** Held verticals (health cover, home loans, careers) can be tried on the preview before they are listed. One daily sync per environment would double requests to each retailer, so dev loads energy by hand when needed.
7. **ChatGPT preview zip.** Each dev build also attaches `askrighto-next-chatgpt-plugin.zip` to the workflow run, for desktop testing. It is never uploaded to the OpenAI portal.

## Risks

- **VM memory.** See Impact. If dev doesn't fit, it runs only when someone is testing (`docker compose stop`).
- **Drift between `dev` and `main`.** Mitigated by merge commits only and same-day back-merges of hotfixes, as in open-design.
- **The in-flight 0.2.0 listing.** `main` is at 0.2.0 now. Create `dev` from that commit, so no unreleased work sits on `main`.

## Open questions for Iven

- Dev domain: `askrighto-dev.feimacode.com` (recommended, matches `design-dev`)?
- Next repo name: `feimacode/askrighto-next`?
