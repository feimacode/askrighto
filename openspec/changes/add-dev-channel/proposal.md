## Why

Ask Righto 0.2.0 is going to the Claude and ChatGPT directories. Today every merge to `main` builds `:latest`, the feima-infra deploy defaults to `latest`, and the Claude marketplace and directory read `plugin/` on `main`. Day-to-day work can therefore reach listed users through a redeploy without a version, a skill edit or a manifest change. Iven (2 Dec 2026) asked for a dev server and a dev branch, using `feimacode/open-design-agent-kit` as the reference, because it already has this flow (its `docs/contributing/releasing.md`, "Branches and channels", the `dev-publish.yml` workflow and `scripts/next-channel.mjs`; feima-infra PR #16 runs its dev host).

## What Changes

The open-design flow, mapped onto Ask Righto:

| | `dev` (preview, `next`) | `main` (stable) |
|---|---|---|
| Gets changes from | Pull requests from feature, fix and `claude/*` branches, with CI green | `dev` at a release, or a `hotfix/*` branch |
| Image | `:dev` and `:X.Y.Z-dev.N`, pulled on a timer by the dev host `askrighto-dev.feimacode.com` | `:X.Y.Z` and `:stable` from `release.yml`, deployed to prod by hand |
| Plugins | `feimacode/askrighto-next`, a preview marketplace rewritten by each dev build: plugin `askrighto-next`, pointed at the dev host | This repo's marketplace, the Claude directory, the ChatGPT zip from a release |

- **`main` stays the default branch**, because Claude's marketplace and the Claude directory read the default branch. PRs are opened against `dev`. A CI `pr-source` check fails any PR into `main` that does not come from `dev` or `hotfix/*`. `pr-source` and the tests become required in the `main` ruleset.
- **Dev publish** (`dev-publish.yml`) runs nightly at 16:00 UTC (3 AM Sydney in summer), and only when `dev` has moved since the last build (recorded in the next repo's last commit, "from <sha>"). It can also be run by hand. It runs the full suite, stamps the version `X.Y.Z-dev.<run>` in the throwaway checkout only (the next minor once `X.Y.Z` is released, so `next` sorts above stable), pushes `:dev` and `:X.Y.Z-dev.<run>`, and rewrites `feimacode/askrighto-next`.
- **`image.yml` stops building `:latest` on `main`.** Prod only ever runs a versioned image.
- **Files in this repo always point at prod.** `plugin/` keeps `askrighto.feimacode.com` on every branch. `scripts/next-channel.mjs` writes the dev host, the `-next` name and the dev version into the copies in the next repo only.
- **Releasing from `dev`:** bump and changelog in a PR into `dev`, then run Release on `dev` (it tags `dev`'s head). Merge `dev` into `main` with a merge commit, never a squash, then deploy the version. A hotfix merged into `main` is merged back into `dev` the same day.
- **Dev host (feima-infra):** the same role in `global_dev` on `:dev`, with an auto-update timer (reusing the open-design role's task), its own compose project, port and network, and schema `askrighto_dev`. It serves every vertical on `/mcp` and runs no daily energy sync. Prod refuses `dev` and `latest` and defaults to `stable`.

## Impact

- **Secrets:** `NEXT_REPO_TOKEN` (fine-grained, contents write on `feimacode/askrighto-next` only), and in feima-infra `vault_askrighto_dev_database_url` for a role limited to `askrighto_dev`.
- **Iven, in GitHub:** create the `dev` branch protection and the `feimacode/askrighto-next` repo (public, empty).
- **VM memory:** prod askrighto (768 MB), both Open Design gateways and inkview share one small VM. The dev host gets about 384 MB and no health load, after a `free -m` check.
- **Data sources:** none new. The same open data as prod, in a second schema. The daily energy sync stays prod-only, so retailers see no doubled traffic.
